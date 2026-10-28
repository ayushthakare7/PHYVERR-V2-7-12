import prisma from "../db.js";

/**
 * Find client profile by user ID
 */
export const findByUserId = async (userId) => {
  return prisma.clientProfile.findUnique({
    where: {
      userId,
    },
    include: {
      location: true,
    },
  });
};

/**
 * Find client profile by ID
 */
export const findById = async (clientProfileId) => {
  return prisma.clientProfile.findUnique({
    where: {
      id: clientProfileId,
    },
    include: {
      location: true,
    },
  });
};

/**
 * Create client profile
 */
export const create = async (data) => {
  return prisma.clientProfile.create({
    data,
    include: {
      location: true,
    },
  });
};

/**
 * Update client profile
 */
export const update = async (userId, data) => {
  return prisma.clientProfile.update({
    where: {
      userId,
    },
    data,
    include: {
      location: true,
    },
  });
};

/**
 * Create client location
 */
export const createLocation = async (data) => {
  return prisma.clientLocation.create({
    data,
  });
};

/**
 * Find client location
 */
export const findLocationByClientProfileId = async (
  clientProfileId
) => {
  return prisma.clientLocation.findUnique({
    where: {
      clientProfileId,
    },
  });
};

/**
 * Update client location
 */
export const updateLocation = async (
  clientProfileId,
  data
) => {
  return prisma.clientLocation.update({
    where: {
      clientProfileId,
    },
    data,
  });
};

/**
 * Upsert client location
 */
export const upsertLocation = async (
  clientProfileId,
  data
) => {
  return prisma.clientLocation.upsert({
    where: {
      clientProfileId,
    },

    create: {
      clientProfileId,
      ...data,
    },

    update: {
      ...data,
    },
  });
};

/**
 * Delete client location
 */
export const deleteLocation = async (
  clientProfileId
) => {
  return prisma.clientLocation.delete({
    where: {
      clientProfileId,
    },
  });
};