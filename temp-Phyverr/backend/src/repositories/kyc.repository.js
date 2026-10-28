import prisma from "../db.js";

export const createKycProfile = async (providerId, data) => {
  return prisma.kycProfile.create({
    data: {
      providerId,
      ...data,
    },
  });
};

export const findKycByProviderId = async (providerId) => {
  return prisma.kycProfile.findUnique({
    where: {
      providerId,
    },
  });
};

export const updateKycProfile = async (providerId, data) => {
  return prisma.kycProfile.update({
    where: {
      providerId,
    },
    data,
  });
};

export const updateKycStatus = async (providerId, data) => {
  return prisma.kycProfile.update({
    where: {
      providerId,
    },
    data,
  });
};

export const getKycStatusByProviderId = async (providerId) => {
  return prisma.kycProfile.findUnique({
    where: {
      providerId,
    },
    select: {
      status: true,
    },
  });
};