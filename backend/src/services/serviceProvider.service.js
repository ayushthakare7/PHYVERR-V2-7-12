import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";

export const createProviderProfile = async (userId, data) => {
  const existingProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (existingProfile) {
    const error = new Error("Service provider profile already exists");
    error.code = "PROVIDER_PROFILE_EXISTS";
    error.statusCode = 409;
    throw error;
  }

  const providerProfile =
    await serviceProviderRepository.createProviderProfile(userId, data);

  return providerProfile;
};

export const getProviderProfile = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    const error = new Error("Service provider profile not found");
    error.code = "PROVIDER_PROFILE_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  return providerProfile;
};

export const updateProviderProfile = async (userId, data) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    const error = new Error("Service provider profile not found");
    error.code = "PROVIDER_PROFILE_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  return serviceProviderRepository.updateProviderProfile(userId, data);
};

export const getProviderDashboard = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    const error = new Error("Service provider profile not found");
    error.code = "PROVIDER_PROFILE_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  return providerProfile;
};