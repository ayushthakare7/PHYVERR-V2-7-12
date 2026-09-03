import prisma from "../db.js";

import * as serviceRepository
  from "../repositories/service.repository.js";

import * as serviceProviderRepository
  from "../repositories/serviceProvider.repository.js";

import * as metadataRepository
  from "../repositories/metadataField.repository.js";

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


export const createService = async (
  userId,
  data
) => {

  // 1. Check provider

  const provider =
    await serviceProviderRepository
      .findProviderProfileByUserId(userId);

  if (!provider) {

    throw createError(
      "Provider profile not found",
      "PROVIDER_PROFILE_NOT_FOUND",
      404
    );

  }


  // 2. Automatically determine revenue model

  let revenueModel;

  if (
    data.serviceType === "PHYSICAL" &&
    data.pricingType === "VARIABLE"
  ) {

    revenueModel = "SUBSCRIPTION";

  } else if (
    (data.serviceType === "PHYSICAL" || data.serviceType === "REMOTE") &&
    data.pricingType === "FIXED"
  ) {

    revenueModel = "COMMISSION";

  } else {

    throw createError(
      "Invalid service type and pricing type combination",
      "INVALID_SERVICE_CONFIGURATION",
      400
    );

  }


  // 3. Automatically determine subscription requirement

  const subscriptionRequired =
    revenueModel === "SUBSCRIPTION";


  // 4. Create service

  const service =
    await serviceRepository.createService({

      providerId: provider.id,

      categoryId: data.categoryId,

      subcategoryId: data.subcategoryId,

      title: data.title,

      description: data.description,

      serviceType: data.serviceType,

      pricingType: data.pricingType,

      // Automatically generated
      revenueModel,

      // Automatically generated
      subscriptionRequired,

    });


  // 5. Create metadata values after service exists

  if (
    data.metadata &&
    data.metadata.length
  ) {

    await prisma.serviceMetadataValue.createMany({

      data:
        data.metadata.map(item => ({

          serviceId: service.id,

          fieldId: item.fieldId,

          value: item.value,

        })),

    });

  }


  return service;

};