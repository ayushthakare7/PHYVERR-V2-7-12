import prisma from "../db.js";


/**
 * Create service package
 */
export const createServicePackage = async (
  data
) => {
  return prisma.servicePackage.create({
    data,
  });
};


/**
 * Get service package by ID
 */
export const findServicePackageById = async (
  packageId
) => {
  return prisma.servicePackage.findUnique({
    where: {
      id: packageId,
    },
  });
};


/**
 * Get all packages of a service
 */
export const findPackagesByServiceId = async (
  serviceId
) => {
  return prisma.servicePackage.findMany({
    where: {
      serviceId,
    },

    orderBy: {
      price: "asc",
    },
  });
};


/**
 * Get package by service + package type
 */
export const findPackageByServiceAndType = async (
  serviceId,
  type
) => {
  return prisma.servicePackage.findUnique({
    where: {
      serviceId_type: {
        serviceId,
        type,
      },
    },
  });
};


/**
 * Update service package
 */
export const updateServicePackage = async (
  packageId,
  data
) => {
  return prisma.servicePackage.update({
    where: {
      id: packageId,
    },

    data,
  });
};


/**
 * Delete service package
 */
export const deleteServicePackage = async (
  packageId
) => {
  return prisma.servicePackage.delete({
    where: {
      id: packageId,
    },
  });
};