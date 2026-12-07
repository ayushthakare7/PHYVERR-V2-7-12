export interface CurrentLocationDetails {
  latitude: number;
  longitude: number;
  label: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export function getBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This browser does not support GPS location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (error) => {
      if (error.code === error.PERMISSION_DENIED) reject(new Error("Location permission was denied. Allow location access in your browser and try again."));
      else if (error.code === error.TIMEOUT) reject(new Error("Your location could not be detected in time. Please try again."));
      else reject(new Error("Unable to detect your current location. Check your device location settings."));
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}

export async function getCurrentLocationDetails(): Promise<CurrentLocationDetails> {
  const position = await getBrowserPosition();
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
    { headers: { "Accept": "application/json", "Accept-Language": "en" } },
  );
  if (!response.ok) throw new Error("GPS was detected, but the address could not be resolved. Please try again.");
  const result = await response.json() as {
    display_name?: string;
    address?: Record<string, string>;
  };
  const address = result.address ?? {};
  const city = address.city || address.town || address.village || address.municipality || address.county || "";
  const state = address.state || address.state_district || "";
  const road = [address.house_number, address.road].filter(Boolean).join(" ");
  const area = address.suburb || address.neighbourhood || address.quarter || address.residential || "";
  const label = [area || city, state].filter(Boolean).join(", ") || result.display_name || "Current location";

  return {
    latitude,
    longitude,
    label,
    addressLine1: road || area || result.display_name || "",
    addressLine2: road && area ? area : "",
    city,
    state,
    postalCode: address.postcode || "",
    country: address.country || "India",
  };
}

export function persistCurrentCoordinates(latitude: number, longitude: number) {
  try {
    localStorage.setItem("phyverr.locationCoordinates", JSON.stringify({ latitude, longitude }));
  } catch {
    // Location filtering remains available for the current session.
  }
}
