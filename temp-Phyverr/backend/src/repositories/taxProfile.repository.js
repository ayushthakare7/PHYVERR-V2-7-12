import prisma from "../db.js";

export const createTaxProfile = async (providerId, data) => {
  return prisma.taxProfile.create({
    data: {
      providerId,
      ...data,
    },
  });
};

export const findTaxProfileByProviderId = async (providerId) => {
  return prisma.taxProfile.findUnique({
    where: {
      providerId,
    },
  });
};

export const updateTaxProfile = async (providerId, data) => {
  return prisma.taxProfile.update({
    where: {
      providerId,
    },
    data,
  });
};