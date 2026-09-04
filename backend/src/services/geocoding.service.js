import { geocodingConfig } from "../config/geocoding.js";

const buildAddressText = ({
  locationName,
  addressLine1,
  addressLine2,
  city,
  state,
  postalCode,
  country,
}) => {
  return [
    locationName,
    addressLine1,
    addressLine2,
    city,
    state,
    postalCode,
    country,
  ]
    .filter(Boolean)
    .join(", ");
};

export const geocodeAddress = async (location) => {
  if (!geocodingConfig.apiKey) {
    throw new Error("GEOAPIFY_API_KEY is not configured");
  }

  const addressText = buildAddressText(location);

  if (!addressText) {
    throw new Error("Location address is required");
  }

  const params = new URLSearchParams({
    text: addressText,
    country: "India",
    lang: "en",
    limit: "1",
    format: "json",
    apiKey: geocodingConfig.apiKey,
  });

  const response = await fetch(
    `${geocodingConfig.baseUrl}?${params.toString()}`
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Geoapify geocoding failed: ${response.status} ${errorText}`
    );
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(
      "Unable to find coordinates for the provided location"
    );
  }

  const result = data.results[0];

  if (
    typeof result.lat !== "number" ||
    typeof result.lon !== "number"
  ) {
    throw new Error(
      "Geocoding response does not contain valid coordinates"
    );
  }

  return {
    latitude: result.lat,
    longitude: result.lon,
  };
};