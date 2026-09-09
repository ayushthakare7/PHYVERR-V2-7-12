import * as serviceRepository from "../repositories/service.repository.js";

import * as servicePackageRepository from "../repositories/servicePackage.repository.js";


/**
 * Create service package
 */
export const createServicePackage = async (
  serviceId,
  data
) => {

  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error(
      "Service not found"
    );
  }


  if (service.approvalStatus === "REJECTED") {
    throw new Error(
      "Packages cannot be added to a rejected service"
    );
  }


  /**
   * Get existing packages
   */
  const existingPackages =
    await servicePackageRepository.findPackagesByServiceId(
      serviceId
    );


  /**
   * -----------------------------------------
   * INSPECTION SERVICE RULE
   * -----------------------------------------
   *
   * If inspection is required:
   *
   * Only BASIC package is allowed.
   *
   * Maximum 1 package.
   */
  if (service.inspectionRequired) {

    if (data.type !== "BASIC") {
      throw new Error(
        "A service requiring inspection can only have a BASIC package"
      );
    }

    if (existingPackages.length >= 1) {
      throw new Error(
        "A service requiring inspection can have only one package"
      );
    }
  }


  /**
   * -----------------------------------------
   * NORMAL SERVICE RULE
   * -----------------------------------------
   *
   * If inspection is not required:
   *
   * BASIC
   * STANDARD
   * PREMIUM
   *
   * Maximum 3 packages.
   */
  if (!service.inspectionRequired) {

    if (existingPackages.length >= 3) {
      throw new Error(
        "A service can have a maximum of 3 packages"
      );
    }
  }


  /**
   * -----------------------------------------
   * DUPLICATE PACKAGE RULE
   * -----------------------------------------
   */
  const existingPackage =
    await servicePackageRepository
      .findPackageByServiceAndType(
        serviceId,
        data.type
      );

  if (existingPackage) {
    throw new Error(
      `${data.type} package already exists for this service`
    );
  }


  const packageData = {
    serviceId,

    type: data.type,

    name: data.name,

    description:
      data.description,

    price:
      data.price,

    deliveryTime:
      data.deliveryTime,

    deliveryTimeUnit:
      data.deliveryTimeUnit,

    revisions:
      data.revisions,

    isActive:
      data.isActive ?? true,
  };


  return servicePackageRepository
    .createServicePackage(
      packageData
    );
};


/**
 * Get service packages
 */
export const getServicePackages = async (
  serviceId
) => {

  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error(
      "Service not found"
    );
  }

  return servicePackageRepository
    .findPackagesByServiceId(
      serviceId
    );
};


/**
 * Update service package
 */
export const updateServicePackage = async (
  serviceId,
  packageId,
  data
) => {

  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error(
      "Service not found"
    );
  }


  if (service.approvalStatus === "REJECTED") {
    throw new Error(
      "Packages cannot be updated on a rejected service"
    );
  }


  const servicePackage =
    await servicePackageRepository
      .findServicePackageById(
        packageId
      );

  if (!servicePackage) {
    throw new Error(
      "Service package not found"
    );
  }


  if (
    servicePackage.serviceId !==
    serviceId
  ) {
    throw new Error(
      "Package does not belong to this service"
    );
  }


  /**
   * -----------------------------------------
   * INSPECTION SERVICE RULE
   * -----------------------------------------
   */
  const finalType =
    data.type ??
    servicePackage.type;

  if (
    service.inspectionRequired &&
    finalType !== "BASIC"
  ) {
    throw new Error(
      "A service requiring inspection can only have a BASIC package"
    );
  }


  /**
   * -----------------------------------------
   * DUPLICATE TYPE RULE
   * -----------------------------------------
   *
   * Only check when package type
   * is being changed.
   */
  if (
    data.type !== undefined &&
    data.type !== servicePackage.type
  ) {

    const existingPackage =
      await servicePackageRepository
        .findPackageByServiceAndType(
          serviceId,
          data.type
        );

    if (existingPackage) {
      throw new Error(
        `${data.type} package already exists for this service`
      );
    }
  }


  const packageData = {};


  if (data.type !== undefined) {
    packageData.type =
      data.type;
  }

  if (data.name !== undefined) {
    packageData.name =
      data.name;
  }

  if (data.description !== undefined) {
    packageData.description =
      data.description;
  }

  if (data.price !== undefined) {
    packageData.price =
      data.price;
  }

  if (data.deliveryTime !== undefined) {
    packageData.deliveryTime =
      data.deliveryTime;
  }

  if (data.deliveryTimeUnit !== undefined) {
    packageData.deliveryTimeUnit =
      data.deliveryTimeUnit;
  }

  if (data.revisions !== undefined) {
    packageData.revisions =
      data.revisions;
  }

  if (data.isActive !== undefined) {
    packageData.isActive =
      data.isActive;
  }


  return servicePackageRepository
    .updateServicePackage(
      packageId,
      packageData
    );
};


/**
 * Delete service package
 */
export const deleteServicePackage = async (
  serviceId,
  packageId
) => {

  await serviceRepository.findServiceById(
    serviceId
  );


  const servicePackage =
    await servicePackageRepository
      .findServicePackageById(
        packageId
      );

  if (!servicePackage) {
    throw new Error(
      "Service package not found"
    );
  }


  if (
    servicePackage.serviceId !==
    serviceId
  ) {
    throw new Error(
      "Package does not belong to this service"
    );
  }


  return servicePackageRepository
    .deleteServicePackage(
      packageId
    );
};