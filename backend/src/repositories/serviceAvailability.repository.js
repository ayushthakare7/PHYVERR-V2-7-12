import prisma from "../db.js";

export const createAvailability = async (data) => {
  return prisma.serviceAvailability.create({
    data,
  });
};

export const findAvailabilityById = async (id) => {
  return prisma.serviceAvailability.findUnique({
    where: {
      id,
    },
  });
};

export const findAvailabilityByServiceId = async (serviceId) => {
  return prisma.serviceAvailability.findMany({
    where: {
      serviceId,
    },
    orderBy: [
      {
        dayOfWeek: "asc",
      },
      {
        startTime: "asc",
      },
    ],
  });
};

export const findAvailabilityByServiceAndType = async (
  serviceId,
  type
) => {
  return prisma.serviceAvailability.findFirst({
    where: {
      serviceId,
      type,
    },
  });
};

export const findAvailabilityByServiceAndDay = async (
  serviceId,
  dayOfWeek
) => {
  return prisma.serviceAvailability.findMany({
    where: {
      serviceId,
      dayOfWeek,
    },
    orderBy: {
      startTime: "asc",
    },
  });
};

export const updateAvailability = async (id, data) => {
  return prisma.serviceAvailability.update({
    where: {
      id,
    },
    data,
  });
};

export const deleteAvailability = async (id) => {
  return prisma.serviceAvailability.delete({
    where: {
      id,
    },
  });
};