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

const distanceInKm = (lat1, lon1, lat2, lon2) => {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const isWithinServiceRadius = (service, latitude, longitude) => {
  if (service.serviceType === "REMOTE") return true;
  if (latitude == null || longitude == null || !service.location) return false;

  const location = service.location;
  const serviceLatitude = Number(location.latitude);
  const serviceLongitude = Number(location.longitude);
  const serviceRadiusKm = Number(location.serviceRadiusKm);

  if (
    !Number.isFinite(serviceLatitude) ||
    !Number.isFinite(serviceLongitude) ||
    !Number.isFinite(serviceRadiusKm) ||
    serviceRadiusKm < 0
  ) return false;

  return distanceInKm(latitude, longitude, serviceLatitude, serviceLongitude) <= serviceRadiusKm;
};

export const getPublicServices = async ({ search, categoryId, subcategoryId, serviceType, latitude, longitude }) => {
  // Never expose a physical service as discoverable when the client has not
  // supplied coordinates to verify the provider's service radius.
  const requestedType = serviceType || null;
  const effectiveType = requestedType || (latitude == null || longitude == null ? "REMOTE" : null);

  // A physical listing cannot be shown until its coverage can be verified.
  if (effectiveType === "PHYSICAL" && (latitude == null || longitude == null)) {
    return [];
  }

  const services = await serviceRepository.findPublicServices({
    search,
    categoryId,
    subcategoryId,
    serviceType: effectiveType,
  });

  return services
    .filter((service) => isWithinServiceRadius(service, latitude, longitude))
    .map((service) => {
      const distanceKm = service.serviceType === "PHYSICAL" && latitude != null && longitude != null
        ? distanceInKm(latitude, longitude, Number(service.location.latitude), Number(service.location.longitude))
        : null;
      const ratings = service.reviews.map((review) => review.rating);
      const averageRating = ratings.length
        ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10) / 10
        : null;
      return {
        ...service,
        // Keep exact street address, coordinates and provider radius private.
        location: service.location ? {
          city: service.location.city,
          state: service.location.state,
          country: service.location.country,
        } : null,
        distanceKm,
        averageRating,
        reviewCount: ratings.length,
      };
    });
};

export const getPublicServiceById = async (serviceId, { latitude, longitude }) => {
  const service = await serviceRepository.findPublicServiceById(serviceId);
  if (!service || !isWithinServiceRadius(service, latitude, longitude)) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  const ratings = service.reviews.map((review) => review.rating);
  const averageRating = ratings.length
    ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10) / 10
    : null;

  const distanceKm = service.serviceType === "PHYSICAL" && latitude != null && longitude != null
    ? distanceInKm(latitude, longitude, Number(service.location.latitude), Number(service.location.longitude))
    : null;

  return {
    ...service,
    // Public service details must not reveal the provider's exact address.
    location: service.location ? {
      city: service.location.city,
      state: service.location.state,
      country: service.location.country,
    } : null,
    distanceKm,
    averageRating,
    reviewCount: ratings.length,
  };
};
