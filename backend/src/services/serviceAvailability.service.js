import * as availabilityRepository from "../repositories/serviceAvailability.repository.js";
import prisma from "../db.js";
import * as serviceRepository
  from "../repositories/service.repository.js";

export const createAvailability = async (
  serviceId,
  data
) => {
  const service = await serviceRepository.findServiceById(serviceId)

  if (!service) {
    throw new Error("Service not found or unauthorized");
  }


  if (data.type === "ALWAYS" || data.type === "ON_REQUEST") {
    const existing =
      await availabilityRepository.findAvailabilityByServiceAndType(
        serviceId,
        data.type
      );

    if (existing) {
      throw new Error(
        `${data.type} availability already exists for this service`
      );
    }
  }

  if (data.type === "SCHEDULED") {
    const existing =
      await availabilityRepository.findAvailabilityByServiceAndDay(
        serviceId,
        data.dayOfWeek
      );

    if (existing.length > 0) {
      throw new Error(
        "Availability already exists for this day"
      );
    }
  }

  return availabilityRepository.createAvailability({
    serviceId,
    type: data.type,
    dayOfWeek: data.dayOfWeek ?? null,
    startTime: data.startTime ?? null,
    endTime: data.endTime ?? null,
    isAvailable: data.isAvailable ?? true,
  });
};

export const getServiceAvailability = async (
  serviceId
) => {
  const service = await serviceRepository.findServiceById(serviceId)

  if (!service) {
    throw new Error("Service not found");
  }

  return availabilityRepository.findAvailabilityByServiceId(
    serviceId
  );
};

export const updateAvailability = async (
  serviceId,
  availabilityId,
  data
) => {
  const service = await serviceRepository.findServiceById(serviceId)

  if (!service) {
    throw new Error("Service not found or unauthorized");
  }

  const availability =
    await availabilityRepository.findAvailabilityById(
      availabilityId
    );

  if (!availability || availability.serviceId !== serviceId) {
    throw new Error("Availability record not found");
  }

  const updateData = {};

  if (data.type !== undefined) {
    updateData.type = data.type;
  }

  if (data.dayOfWeek !== undefined) {
    updateData.dayOfWeek = data.dayOfWeek;
  }

  if (data.startTime !== undefined) {
    updateData.startTime = data.startTime;
  }

  if (data.endTime !== undefined) {
    updateData.endTime = data.endTime;
  }

  if (data.isAvailable !== undefined) {
    updateData.isAvailable = data.isAvailable;
  }

  return availabilityRepository.updateAvailability(
    availabilityId,
    updateData
  );
};

export const deleteAvailability = async (
  serviceId,
  availabilityId
) => {
  const service = await serviceRepository.findServiceById(serviceId)

  if (!service) {
    throw new Error("Service not found or unauthorized");
  }

  const availability =
    await availabilityRepository.findAvailabilityById(
      availabilityId
    );

  if (!availability || availability.serviceId !== serviceId) {
    throw new Error("Availability record not found");
  }

  return availabilityRepository.deleteAvailability(
    availabilityId
  );
};