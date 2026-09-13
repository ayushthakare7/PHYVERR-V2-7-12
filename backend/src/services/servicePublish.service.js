import * as serviceRepository from "../repositories/service.repository.js";
import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";

/**
 * |--------------------------------------------------------------------------
 * | PUBLISH SERVICE
 * |--------------------------------------------------------------------------
 */

export const publishService = async (
  serviceId,
  userId
) => {
  /**
   * 1. Check service exists
   */

  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error("Service not found");
  }

  /**
   * 2. Get provider profile
   */

  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(
      userId
    );

  if (!providerProfile) {
    throw new Error(
      "Service provider profile not found"
    );
  }

  /**
   * 3. Check provider owns service
   */

  if (service.providerId !== providerProfile.id) {
    throw new Error(
      "You are not authorized to publish this service"
    );
  }

  /**
   * 4. Validate service title
   */

  if (
    !service.title ||
    !service.title.trim()
  ) {
    throw new Error(
      "Service title is required before publishing"
    );
  }

  /**
   * 5. Validate service description
   */

  if (
    !service.description ||
    !service.description.trim()
  ) {
    throw new Error(
      "Service description is required before publishing"
    );
  }

  /**
   * 6. Validate service type
   */

  if (!service.serviceType) {
    throw new Error(
      "Service type is required before publishing"
    );
  }

  /**
   * 7. Validate pricing information
   */

  if (!service.pricingType) {
    throw new Error(
      "Pricing information is required before publishing"
    );
  }

  /**
   * 8. Validate revenue model
   */

  if (!service.revenueModel) {
    throw new Error(
      "Revenue model is required before publishing"
    );
  }

  /**
   * 9. At least one requirement
   */

  if (
    !service.requirements ||
    service.requirements.length < 1
  ) {
    throw new Error(
      "At least one requirement is required before publishing"
    );
  }

  /**
   * 10. At least one gallery item
   */

  if (
    !service.gallery ||
    service.gallery.length < 1
  ) {
    throw new Error(
      "At least one gallery item is required before publishing"
    );
  }

  /**
   * 11. At least one package
   */

  if (
    !service.packages ||
    service.packages.length < 1
  ) {
    throw new Error(
      "At least one package is required before publishing"
    );
  }


  if (service.approvalStatus === "REJECTED") {
    throw new Error(
      "Rejected service cannot be published"
    );
  }


  if (
    service.approvalStatus === "PENDING_REVIEW" ||
    service.approvalStatus === "APPROVED"
  ) {
    throw new Error(
      "Service has already been submitted for publishing"
    );
  }


  return serviceRepository.publishService(
    serviceId
  );
};