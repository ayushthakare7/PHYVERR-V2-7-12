import prisma from "../db.js";

import * as serviceRepository
  from "../repositories/service.repository.js";

import * as serviceProviderRepository
  from "../repositories/serviceProvider.repository.js";

import * as metadataRepository
  from "../repositories/metadataField.repository.js";


import { createLocation } from "../repositories/location.repository.js";

import { geocodeAddress } from "./geocoding.service.js";

const createError = (
  message,
  code,
  statusCode
) => {
  const error = new Error(message);

  error.code = code;
  error.statusCode = statusCode;

  return error;
};


export const createNewService = async (serviceData) => {
  let coordinates = null;

  if (serviceData.serviceType === "PHYSICAL") {
    if (!serviceData.location) {
      throw new Error(
        "Location is required for physical services"
      );
    }

    coordinates = await geocodeAddress(
      serviceData.location
    );
  }

  return prisma.$transaction(async (tx) => {
    const service = await serviceRepository.createService(tx, {
      providerId: serviceData.providerId,

      categoryId: serviceData.categoryId,
      subcategoryId: serviceData.subcategoryId,

      title: serviceData.title,
      description: serviceData.description,

      serviceType: serviceData.serviceType,
      pricingType: serviceData.pricingType,
      revenueModel: serviceData.revenueModel,

      approvalStatus: "DRAFT",
      availabilityStatus: "AVAILABLE",

      inspectionFeeType:
        serviceData.inspectionFeeType,

      inspectionFee:
        serviceData.inspectionFee,

      commissionRate:
        serviceData.commissionRate,

      subscriptionRequired:
        serviceData.subscriptionRequired ?? false,

      maxTags:
        serviceData.maxTags ?? 5,
    });

    let location = null;

    if (
      serviceData.serviceType === "PHYSICAL" &&
      serviceData.location
    ) {
      location = await createLocation(tx, {
        serviceId: service.id,

        locationName:
          serviceData.location.locationName,

        addressLine1:
          serviceData.location.addressLine1,

        addressLine2:
          serviceData.location.addressLine2,

        city:
          serviceData.location.city,

        state:
          serviceData.location.state,

        postalCode:
          serviceData.location.postalCode,

        country:
          serviceData.location.country ?? "India",

        latitude: coordinates.latitude,

        longitude: coordinates.longitude,

        serviceRadiusKm:
          serviceData.location.serviceRadiusKm,
      });
    }

    return {
      ...service,
      location,
    };
  });
};


// Admin: get pending services
export const getPendingServices = async () => {
  return serviceRepository.findPendingServices();
};


// Admin: get complete service
export const getServiceForAdmin = async (serviceId) => {
  const service =
    await serviceRepository.findServiceForAdmin(serviceId);

  if (!service) {
    throw new Error("Service not found");
  }

  return service;
};


// Admin: approve service
export const approveService = async (serviceId) => {
  const service =
    await serviceRepository.findServiceForAdmin(serviceId);

  if (!service) {
    throw new Error("Service not found");
  }

  if (service.approvalStatus !== "PENDING_REVIEW") {
    throw new Error(
      `Service cannot be approved from ${service.approvalStatus} status`
    );
  }

  return serviceRepository.approveService(serviceId);
};


// Admin: reject service
export const rejectService = async (serviceId, reason) => {
  const service =
    await serviceRepository.findServiceForAdmin(serviceId);

  if (!service) {
    throw new Error("Service not found");
  }

  if (service.approvalStatus !== "PENDING_REVIEW") {
    throw new Error(
      `Service cannot be rejected from ${service.approvalStatus} status`
    );
  }

  if (!reason || !reason.trim()) {
    throw new Error("Rejection reason is required");
  }

  return serviceRepository.rejectService(
    serviceId,
    reason.trim()
  );
};