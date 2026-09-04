import {
  createLocation,
  findLocationByServiceId,
  updateLocationByServiceId,
} from "../repositories/location.repository.js";

import { geocodeAddress } from "./geocoding.service.js";

export const createServiceLocation = async ({
  serviceId,
  location,
}) => {
  const existingLocation = await findLocationByServiceId(serviceId);

  if (existingLocation) {
    throw new Error("Location already exists for this service");
  }

  const {
    serviceRadiusKm,
    ...address
  } = location;

  const coordinates = await geocodeAddress(address);

  return createLocation({
    serviceId,

    ...address,

    latitude: coordinates.latitude,
    longitude: coordinates.longitude,

    serviceRadiusKm,
  });
};

export const updateServiceLocation = async ({
  serviceId,
  location,
}) => {
  const {
    serviceRadiusKm,
    ...address
  } = location;

  const coordinates = await geocodeAddress(address);

  return updateLocationByServiceId(serviceId, {
    ...address,

    latitude: coordinates.latitude,
    longitude: coordinates.longitude,

    serviceRadiusKm,
  });
};