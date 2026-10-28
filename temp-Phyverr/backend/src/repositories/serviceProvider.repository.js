import prisma from "../db.js";

export const createProviderProfile = async (userId, data = {}) => {
  return prisma.serviceProviderProfile.create({
    data: {
      userId,
      ...data,
    },
  });
};

export const findProviderProfileByUserId = async (userId) => {
  return prisma.serviceProviderProfile.findUnique({
    where: {
      userId,
    },
  });
};

export const updateProviderProfile = async (userId, data) => {
  return prisma.serviceProviderProfile.update({
    where: {
      userId,
    },
    data,
  });
};

