import * as clientProfileRepository from "../repositories/clientProfile.repository.js";
import { geocodeAddress } from "./geocoding.service.js";

/**
 * Get client profile
 */
export const getClientProfile = async (userId) => {
  const profile =
    await clientProfileRepository.findByUserId(userId);

  if (!profile) {
    throw new Error("Client profile not found");
  }

  return profile;
};

/**
 * Create client profile
 */
export const createClientProfile = async (
  userId,
  data
) => {
  const existing =
    await clientProfileRepository.findByUserId(userId);

  if (existing) {
    throw new Error("Client profile already exists");
  }

  return clientProfileRepository.create({
    userId,

    firstName: data.firstName ?? null,
    lastName: data.lastName ?? null,
    profileImage: data.profileImage ?? null,
    bio: data.bio ?? null,

    gender: data.gender ?? "MALE",

    city: data.city ?? null,
    state: data.state ?? null,
    country: data.country ?? "India",
  });
};

/**
 * Update client profile
 */
export const updateClientProfile = async (
  userId,
  data
) => {
  const existing =
    await clientProfileRepository.findByUserId(userId);

  if (!existing) {
    throw new Error("Client profile not found");
  }

  return clientProfileRepository.update(
    userId,
    data
  );
};

/**
 * Create or update client location
 */
export const upsertClientLocation = async (
  userId,
  data
) => {
    let coordinates=null
    const profile =
    await clientProfileRepository.findByUserId(userId);

    const location = {
    locationName: data.locationName ?? null,
    addressLine1: data.addressLine1 ?? null,
    addressLine2: data.addressLine2 ?? null,
    city: data.city ?? null,
    state: data.state ?? null,
    postalCode: data.postalCode ?? null,
    country: data.country ?? "India",
  };

    coordinates= await geocodeAddress(location)

  if (!profile) {
    throw new Error("Client profile not found");
  }

  const locationData = {
    ...location,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
  };


  return clientProfileRepository.upsertLocation(
    profile.id,
    locationData
  );
};

/**
 * Get client location
 */
export const getClientLocation = async (
  userId
) => {
  const profile =
    await clientProfileRepository.findByUserId(userId);

  if (!profile) {
    throw new Error("Client profile not found");
  }

  const location =
    await clientProfileRepository.findLocationByClientProfileId(
      profile.id
    );

  if (!location) {
    throw new Error("Client location not found");
  }

  return location;
};

/**
 * Delete client location
 */
export const deleteClientLocation = async (
  userId
) => {
  const profile =
    await clientProfileRepository.findByUserId(userId);

  if (!profile) {
    throw new Error("Client profile not found");
  }

  const location =
    await clientProfileRepository.findLocationByClientProfileId(
      profile.id
    );

  if (!location) {
    throw new Error("Client location not found");
  }

  await clientProfileRepository.deleteLocation(
    profile.id
  );

  return true;
};