import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";
import * as kycRepository from "../repositories/kyc.repository.js";

const createError = (message, code, statusCode) => {
  const error = new Error(message);
  error.code = code;
  error.statusCode = statusCode;
  return error;
};

export const createKyc = async (userId, data) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const existingKyc = await kycRepository.findKycByProviderId(
    providerProfile.id
  );

  if (existingKyc) {
    throw createError(
      "KYC profile already exists",
      "KYC_ALREADY_EXISTS",
      409
    );
  }

  const kycData = {
    legalName: data.legalName,
    documentType: data.documentType,
    documentNumber: data.documentNumber,
    documentFrontUrl: data.documentFrontUrl,
    documentBackUrl: data.documentBackUrl,
    selfieUrl: data.selfieUrl,
    submittedAt: new Date(),
    status: "PENDING",
  };

  const kyc = await kycRepository.createKycProfile(
    providerProfile.id,
    kycData
  );

  await serviceProviderRepository.updateProviderProfile(
    providerProfile.userId,
    {
      kycStatus: "PENDING",
    }
  );

  return kyc;
};

export const getKyc = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const kyc = await kycRepository.findKycByProviderId(
    providerProfile.id
  );

  if (!kyc) {
    throw createError(
      "KYC profile not found",
      "KYC_NOT_FOUND",
      404
    );
  }

  return sanitizeKycResponse(kyc);
};

export const updateKyc = async (userId, data) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const existingKyc = await kycRepository.findKycByProviderId(
    providerProfile.id
  );

  if (!existingKyc) {
    throw createError(
      "KYC profile not found",
      "KYC_NOT_FOUND",
      404
    );
  }

  const allowedStatuses = [
    "NOT_STARTED",
    "REJECTED",
    "RESUBMISSION_REQUIRED",
  ];

  if (!allowedStatuses.includes(existingKyc.status)) {
    throw createError(
      "KYC cannot be modified in its current status",
      "KYC_UPDATE_NOT_ALLOWED",
      400
    );
  }

  const updateData = {};

  if (data.legalName !== undefined) {
    updateData.legalName = data.legalName;
  }

  if (data.dateOfBirth !== undefined) {
    updateData.dateOfBirth = new Date(data.dateOfBirth);
  }

  if (data.documentType !== undefined) {
    updateData.documentType = data.documentType;
  }

  if (data.documentNumber !== undefined) {
    updateData.documentNumber = data.documentNumber;
  }

  if (data.documentFrontUrl !== undefined) {
    updateData.documentFrontUrl = data.documentFrontUrl;
  }

  if (data.documentBackUrl !== undefined) {
    updateData.documentBackUrl = data.documentBackUrl;
  }

  if (data.selfieUrl !== undefined) {
    updateData.selfieUrl = data.selfieUrl;
  }

  updateData.status = "PENDING";
  updateData.submittedAt = new Date();
  updateData.rejectionReason = null;

  const updatedKyc = await kycRepository.updateKycProfile(
    providerProfile.id,
    updateData
  );

  return sanitizeKycResponse(updatedKyc);
};

const checkProviderKyc = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    const error = new Error(
      "Create a service provider profile before creating a service"
    );

    error.code = "PROVIDER_PROFILE_REQUIRED";
    error.statusCode = 403;

    throw error;
  }

  const kyc =
    await kycRepository.getKycStatusByProviderId(
      providerProfile.id
    );

  if (!kyc || kyc.status !== "VERIFIED") {
    const error = new Error(
      "Complete KYC verification before creating a service"
    );

    error.code = "KYC_REQUIRED";
    error.statusCode = 403;

    throw error;
  }

  return providerProfile;
};

export const getKycStatus = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    const error = new Error(
      "Service provider profile not found"
    );

    error.code = "PROVIDER_PROFILE_NOT_FOUND";
    error.statusCode = 404;

    throw error;
  }

  const kyc =
    await kycRepository.findKycByProviderId(providerProfile.id);

  if (!kyc) {
    return {
      status: "NOT_STARTED",
      isVerified: false,
    };
  }

  return {
    status: kyc.status,
    isVerified: kyc.status === "VERIFIED",
  };
};


export const verifyKyc = async (userId) => {
  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw createError(
      "Service provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );
  }

  const kyc =
    await kycRepository.findKycByProviderId(providerProfile.id);

  if (!kyc) {
    throw createError(
      "KYC profile not found",
      "KYC_NOT_FOUND",
      404
    );
  }

  if (kyc.status === "VERIFIED") {
    throw createError(
      "KYC is already verified",
      "KYC_ALREADY_VERIFIED",
      400
    );
  }

  const verifiedKyc =
    await kycRepository.updateKycProfile(
      providerProfile.id,
      {
        status: "VERIFIED",
        verifiedAt: new Date(),
        rejectionReason: null,
      }
    );
await serviceProviderRepository.updateProviderProfile(
    providerProfile.userId,
    {
      kycStatus: "VERIFIED",
    }
  );

  return sanitizeKycResponse(verifiedKyc);
};

const sanitizeKycResponse = (kyc) => {
  return {
    id: kyc.id,
    status: kyc.status,
    legalName: kyc.legalName,
    dateOfBirth: kyc.dateOfBirth,
    documentType: kyc.documentType,
    submittedAt: kyc.submittedAt,
    verifiedAt: kyc.verifiedAt,
    rejectionReason: kyc.rejectionReason,
    createdAt: kyc.createdAt,
    updatedAt: kyc.updatedAt,
  };
};