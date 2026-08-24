import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";

import {
  uploadMediaToCloudinary,
} from "../services/media.service.js";

import {
  MEDIA_FOLDERS,
  getMediaFolder,
} from "../utils/media.js";

export const createProviderProfile = async (userId, data) => {
  const existingProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (existingProfile) {
    const error = new Error("Service provider profile already exists");
    error.code = "PROVIDER_PROFILE_EXISTS";
    error.statusCode = 409;
    throw error;
  }

  const { profileImage, ...profileData } = data;

  let uploadedImage = null;

  if (profileImage) {
    const folder = getMediaFolder(
      MEDIA_FOLDERS.PROFILE,
      userId
    );

    uploadedImage = await uploadMediaToCloudinary(profileImage.buffer, {
      resourceType: "image",
      folder,
      publicId: `profile-${userId}`,
      overwrite: true,
    });
  }

  const providerProfile =
    await serviceProviderRepository.createProviderProfile(userId, {
      ...profileData,

      ...(uploadedImage && {
        profileImage: uploadedImage.url,
        profileImagePublicId: uploadedImage.publicId,
      }),
    });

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