import 'dotenv/config'
export const geocodingConfig = {
  provider: "geoapify",
  baseUrl: "https://api.geoapify.com/v1/geocode/search",
  apiKey: process.env.GEOAPIFY_API_KEY,
};