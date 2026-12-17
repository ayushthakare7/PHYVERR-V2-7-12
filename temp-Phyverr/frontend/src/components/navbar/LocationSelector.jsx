import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Crosshair,
  LoaderCircle,
  MapPin,
  Search,
  X,
} from 'lucide-react';

const PHOTON_SEARCH_URL = 'https://photon.komoot.io/api/';
const PHOTON_REVERSE_URL = 'https://photon.komoot.io/reverse';

const emptyLocation = {
  latitude: null,
  longitude: null,
  formattedAddress: '',
  city: '',
  state: '',
  country: 'India',
};

function getPlaceLabel(properties = {}) {
  const parts = [
    properties.name,
    properties.housenumber && properties.street
      ? `${properties.housenumber} ${properties.street}`
      : properties.street,
    properties.suburb,
    properties.district,
    properties.city || properties.town || properties.village,
    properties.state,
    properties.country,
  ].filter(Boolean);

  return [...new Set(parts)].join(', ');
}

function getCity(properties = {}) {
  return (
    properties.city ||
    properties.town ||
    properties.village ||
    properties.municipality ||
    properties.county ||
    ''
  );
}

async function reverseGeocode(latitude, longitude, signal) {
  const url = new URL(PHOTON_REVERSE_URL);
  url.searchParams.set('lat', String(latitude));
  url.searchParams.set('lon', String(longitude));
  url.searchParams.set('lang', 'en');

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Address lookup failed (${response.status}).`);
  }

  const data = await response.json();
  const properties = data.features?.[0]?.properties || {};

  return {
    latitude,
    longitude,
    formattedAddress: getPlaceLabel(properties) || 'Current location',
    city: getCity(properties),
    state: properties.state || '',
    country: properties.country || 'India',
  };
}

function coordinatesOnly(latitude, longitude) {
  return {
    ...emptyLocation,
    latitude,
    longitude,
    formattedAddress: `Current location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
  };
}

export default function LocationSelector() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(emptyLocation);
  const [suggestions, setSuggestions] = useState([]);
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const rootRef = useRef(null);
  const searchAbortRef = useRef(null);

  // Notify the rest of the frontend whenever the selected location changes.
  // Other modules can listen for the 'phyverr:locationchange' window event.
  function saveLocation(nextLocation) {
    setLocation(nextLocation);
    window.dispatchEvent(
      new CustomEvent('phyverr:locationchange', { detail: nextLocation }),
    );
  }

  useEffect(() => {
    if (!open || query.trim().length < 3) {
      setSuggestions([]);
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    searchAbortRef.current?.abort();
    searchAbortRef.current = controller;

    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setError('');

      try {
        const url = new URL(PHOTON_SEARCH_URL);
        url.searchParams.set('q', query.trim());
        url.searchParams.set('limit', '7');
        url.searchParams.set('lang', 'en');

        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
          throw new Error('Location suggestions are temporarily unavailable.');
        }

        const data = await response.json();
        const results = (data.features || [])
          .map((feature) => {
            const [longitude, latitude] = feature.geometry?.coordinates || [];
            const properties = feature.properties || {};

            return {
              id: `${latitude}-${longitude}-${properties.osm_id || properties.name || ''}`,
              latitude,
              longitude,
              properties,
              label: getPlaceLabel(properties),
            };
          })
          .filter(
            (place) =>
              place.label &&
              Number.isFinite(place.latitude) &&
              Number.isFinite(place.longitude),
          );

        setSuggestions(results);
        setShowSuggestions(true);
      } catch (searchError) {
        if (searchError.name !== 'AbortError') {
          setSuggestions([]);
          setError(searchError.message || 'Could not search locations. Try again.');
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setShowSuggestions(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        setShowSuggestions(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      searchAbortRef.current?.abort();
    };
  }, []);

  function chooseSuggestion(place) {
    const selected = {
      latitude: place.latitude,
      longitude: place.longitude,
      formattedAddress: place.label,
      city: getCity(place.properties),
      state: place.properties.state || '',
      country: place.properties.country || 'India',
    };

    saveLocation(selected);
    setQuery('');
    setSuggestions([]);
    setError('');
    setNotice('Location selected successfully.');
    setOpen(false);
    setShowSuggestions(false);
  }

  function findCurrentLocation() {
    setError('');
    setNotice('');

    if (!window.isSecureContext) {
      setError(
        'Location access requires HTTPS. During development, use http://localhost or enable HTTPS.',
      );
      return;
    }

    if (!navigator.geolocation) {
      setError('Your browser does not support geolocation. Search for your area instead.');
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        // Store GPS coordinates immediately. Address lookup must not block location selection.
        saveLocation(coordinatesOnly(latitude, longitude));

        try {
          const controller = new AbortController();
          const timeoutId = window.setTimeout(() => controller.abort(), 8000);
          const resolved = await reverseGeocode(
            latitude,
            longitude,
            controller.signal,
          );
          window.clearTimeout(timeoutId);
          saveLocation({ ...resolved, accuracy });
          setNotice('Your current location has been detected.');
        } catch {
          setNotice(
            'GPS coordinates detected. The readable address could not be loaded, but your location is saved.',
          );
        } finally {
          setIsLocating(false);
          setOpen(false);
          setQuery('');
          setSuggestions([]);
          setShowSuggestions(false);
        }
      },
      (geoError) => {
        const messages = {
          1: 'Location permission was denied. Allow location access for this site in your browser settings, then try again.',
          2: 'Your device could not determine its location. Turn on device location services and try again.',
          3: 'Location detection timed out. Please try again.',
        };

        setError(
          messages[geoError.code] ||
            'Unable to detect your location. You can search for your area manually.',
        );
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current);
          setNotice('');
          setError('');
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="location-trigger group"
      >
        <span className="location-icon-wrap">
          <MapPin size={18} strokeWidth={2} />
        </span>
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.11em] text-gray-500">
            Your location
          </span>
          <span className="block max-w-[142px] truncate text-[13px] font-semibold text-gray-900">
            {location.formattedAddress || 'Select your location'}
          </span>
        </span>
        <ChevronDown size={15} className="hidden text-gray-500 sm:block" />
        <span className="sr-only sm:hidden">Choose location</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose your location"
          className="dropdown-panel left-0 top-[calc(100%+14px)] w-[min(360px,calc(100vw-2rem))]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-gray-950">Set your location</p>
              <p className="mt-1 text-xs text-gray-500">
                Find services available around you.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close location selector"
              onClick={() => setOpen(false)}
              className="icon-button -mr-1 -mt-1"
            >
              <X size={17} />
            </button>
          </div>

          <button
            type="button"
            disabled={isLocating}
            onClick={findCurrentLocation}
            className="mt-5 flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-brand/60 hover:bg-[#1DB954]/[0.06] disabled:cursor-wait disabled:opacity-60"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1DB954]/[0.06] text-brand">
              {isLocating ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Crosshair size={18} />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gray-900">
                {isLocating ? 'Detecting your location…' : 'Use my current location'}
              </span>
              <span className="mt-0.5 block text-xs text-gray-500">
                {isLocating
                  ? 'Waiting for browser location permission'
                  : 'Use GPS / device location'}
              </span>
            </span>
          </button>

          <div className="my-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            Or search manually
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <label
            htmlFor="location-search"
            className="sr-only"
          >
            Search area, street or city
          </label>
          <div className="flex h-11 items-center gap-2 rounded-lg border border-gray-200 px-3 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10">
            {isSearching ? (
              <LoaderCircle size={16} className="shrink-0 animate-spin text-gray-400" />
            ) : (
              <Search size={16} className="shrink-0 text-gray-400" />
            )}
            <input
              id="location-search"
              autoComplete="off"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setShowSuggestions(true);
                setNotice('');
                setError('');
              }}
              placeholder="Type area, street, city or PIN code"
              aria-autocomplete="list"
              aria-expanded={showSuggestions && suggestions.length > 0}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear location search"
                onClick={() => {
                  setQuery('');
                  setSuggestions([]);
                  setError('');
                }}
                className="text-gray-400 hover:text-gray-800"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {showSuggestions && query.trim().length > 0 && query.trim().length < 3 && (
            <p className="mt-2 px-1 text-xs text-gray-400">
              Type at least 3 characters to see location suggestions.
            </p>
          )}

          {showSuggestions && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Location suggestions"
              className="mt-2 max-h-56 overflow-y-auto"
            >
              {suggestions.map((place) => (
                <li key={place.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => chooseSuggestion(place)}
                    className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-gray-50"
                  >
                    <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-5 text-gray-800">
                        {place.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-gray-400">
                        {[place.properties.type, place.properties.country]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {showSuggestions &&
            !isSearching &&
            query.trim().length >= 3 &&
            suggestions.length === 0 &&
            !error && (
              <p className="px-2 py-3 text-xs text-gray-500">
                No matching locations found. Try another spelling or PIN code.
              </p>
            )}

          {error && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-700"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          {notice && (
            <p
              role="status"
              className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-xs leading-5 text-green-800"
            >
              {notice}
            </p>
          )}

          <p className="mt-3 text-[10px] leading-4 text-gray-400">
            Browser GPS is used only after you allow location access. Manual suggestions are
            provided using OpenStreetMap data.
          </p>
        </div>
      )}
    </div>
  );
}
