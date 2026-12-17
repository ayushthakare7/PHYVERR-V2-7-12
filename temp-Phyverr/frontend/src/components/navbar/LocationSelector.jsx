import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, Navigation, Search, X } from 'lucide-react';

const emptyLocation = {
  latitude: null,
  longitude: null,
  formattedAddress: '',
  city: '',
  state: '',
  country: 'India',
};

export default function LocationSelector() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(emptyLocation);
  const [notice, setNotice] = useState('');
  const rootRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function chooseManualLocation(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    setLocation({ ...emptyLocation, formattedAddress: value });
    setNotice('');
    setOpen(false);
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => { setOpen((current) => !current); setNotice(''); }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="location-trigger group"
      >
        <span className="location-icon-wrap"><MapPin size={18} strokeWidth={2} /></span>
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.11em] text-gray-500">Your location</span>
          <span className="block max-w-[142px] truncate text-[13px] font-semibold text-gray-900">
            {location.formattedAddress || 'Select your location'}
          </span>
        </span>
        <ChevronDown size={15} className="hidden text-gray-500 sm:block" />
        <span className="sr-only sm:hidden">Choose location</span>
      </button>

      {open && (
        <div role="dialog" aria-label="Choose your location" className="dropdown-panel left-0 top-[calc(100%+14px)] w-[min( min( calc(100vw-2rem), 360px), 360px)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-gray-950">Set your location</p>
              <p className="mt-1 text-xs text-gray-500">Find services available around you.</p>
            </div>
            <button type="button" aria-label="Close location selector" onClick={() => setOpen(false)} className="icon-button -mr-1 -mt-1"><X size={17} /></button>
          </div>

          <button
            type="button"
            onClick={() => setNotice('Automatic location detection will be available soon.')}
            className="mt-5 flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-brand/60 hover:bg-green-50/50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-brand"><Navigation size={18} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gray-900">Use my current location</span>
              <span className="mt-0.5 block text-xs text-gray-500">Detect your location automatically</span>
            </span>
          </button>

          <div className="my-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-400">
            <span className="h-px flex-1 bg-gray-200" /> Or enter manually <span className="h-px flex-1 bg-gray-200" />
          </div>
          <form onSubmit={chooseManualLocation}>
            <label htmlFor="location-search" className="sr-only">Search area, street or city</label>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-gray-200 px-3 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10">
              <Search size={16} className="shrink-0 text-gray-400" />
              <input id="location-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search area, street or city" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400" />
            </div>
            <button type="submit" disabled={!query.trim()} className="mt-3 h-10 w-full rounded-lg bg-black text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40">Confirm location</button>
          </form>
          {notice && <p role="status" className="mt-3 text-xs text-gray-500">{notice}</p>}
        </div>
      )}
    </div>
  );
}
