import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";
import * as taxProfileRepository from "../repositories/taxProfile.repository.js";

const createError = (message, code, statusCode) => {
  const error = new Error(message);
  error.code = code;
  error.statusCode = statusCode;

  return error;
};

export const createTaxProfile = async (userId, data) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const existingTaxProfile =
    await taxProfileRepository.findTaxProfileByProviderId(
      providerProfile.id
    );

  if (existingTaxProfile) {
    throw createError(
      "Tax profile already exists",
      "TAX_PROFILE_ALREADY_EXISTS",
      409
    );
  }

  const gstRegistered = data.gstRegistered ?? false;

  const taxProfileData = {
    gstRegistered,
    gstin: gstRegistered ? data.gstin : null,
    legalBusinessName: data.legalBusinessName,
    businessType: data.businessType,
    state: data.state,
    country: data.country ?? "India",

    status: gstRegistered
      ? "PENDING"
      : "NOT_REGISTERED",
  };

  const taxProfile =
    await taxProfileRepository.createTaxProfile(
      providerProfile.id,
      taxProfileData
    );

    await serviceProviderRepository.updateProviderProfile(
    providerProfile.userId,
    {
      gstStatus: gstRegistered
        ? "PENDING"
        : "NOT_REGISTERED",
    }
  );

  return sanitizeTaxProfileResponse(taxProfile);
};

export const getTaxProfile = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const taxProfile =
    await taxProfileRepository.findTaxProfileByProviderId(
      providerProfile.id
    );

  if (!taxProfile) {
    throw createError(
      "Tax profile not found",
      "TAX_PROFILE_NOT_FOUND",
      404
    );
  }

  return sanitizeTaxProfileResponse(taxProfile);
};

export const updateTaxProfile = async (userId, data) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const existingTaxProfile =
    await taxProfileRepository.findTaxProfileByProviderId(
      providerProfile.id
    );

  if (!existingTaxProfile) {
    throw createError(
      "Tax profile not found",
      "TAX_PROFILE_NOT_FOUND",
      404
    );
  }

  const updateData = {};

  if (data.gstRegistered !== undefined) {
    updateData.gstRegistered = data.gstRegistered;

    if (data.gstRegistered === true) {
      updateData.status = "PENDING";
    } else {
      updateData.status = "NOT_REGISTERED";
      updateData.gstin = null;
    }
  }

  if (data.gstin !== undefined) {
    updateData.gstin = data.gstin;
  }

  if (data.legalBusinessName !== undefined) {
    updateData.legalBusinessName = data.legalBusinessName;
  }

  if (data.businessType !== undefined) {
    updateData.businessType = data.businessType;
  }

  if (data.state !== undefined) {
    updateData.state = data.state;
  }

  if (data.country !== undefined) {
    updateData.country = data.country;
  }

  const updatedTaxProfile =
    await taxProfileRepository.updateTaxProfile(
      providerProfile.id,
      updateData
    );

  return sanitizeTaxProfileResponse(updatedTaxProfile);
};

export const verifyTaxProfile = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const taxProfile =
    await taxProfileRepository.findTaxProfileByProviderId(
      providerProfile.id
    );

  if (!taxProfile) {
    throw createError(
      "Tax profile not found",
      "TAX_PROFILE_NOT_FOUND",
      404
    );
  }

  if (!taxProfile.gstRegistered) {
    throw createError(
      "GST is not registered for this provider",
      "GST_NOT_REGISTERED",
      400
    );
  }

  if (taxProfile.status === "VERIFIED") {
    throw createError(
      "GST is already verified",
      "GST_ALREADY_VERIFIED",
      400
    );
  }

  if (!taxProfile.gstin) {
    throw createError(
      "GSTIN is required for verification",
      "GSTIN_REQUIRED",
      400
    );
  }

  const verifiedTaxProfile =
    await taxProfileRepository.updateTaxProfile(
      providerProfile.id,
      {
        status: "VERIFIED",
      }
    );

    await serviceProviderRepository.updateProviderProfile(
    providerProfile.userId,
    {
      gstStatus: "VERIFIED",
    }
  );


  return sanitizeTaxProfileResponse(verifiedTaxProfile);
};

const sanitizeTaxProfileResponse = (taxProfile) => {
  return {
    id: taxProfile.id,
    gstRegistered: taxProfile.gstRegistered,
    gstin: taxProfile.gstin,
    legalBusinessName: taxProfile.legalBusinessName,
    businessType: taxProfile.businessType,
    state: taxProfile.state,
    country: taxProfile.country,
    status: taxProfile.status,
    createdAt: taxProfile.createdAt,
    updatedAt: taxProfile.updatedAt,
  };
};