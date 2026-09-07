import * as serviceRepository from "../repositories/service.repository.js";

import * as requirementRepository from "../repositories/serviceRequirement.repository.js";


/**
 * Create requirement
 */
export const createRequirement = async (
  serviceId,
  data
) => {
  const service =
    await serviceRepository.findServiceById(serviceId)

  if (service.approvalStatus === "REJECTED") {
    throw new Error(
      "Requirements cannot be added to a rejected service"
    );
  }

  const requirementData = {
    serviceId,
    question: data.question,
    type: data.type,
    required: data.required ?? true,
    sortOrder: data.sortOrder ?? 0,
  };

  const options =
    data.options?.map((option) => ({
      value: option.value,
      label: option.label,
      sortOrder: option.sortOrder ?? 0,
    })) ?? [];

  return requirementRepository.createRequirementWithOptions(
    requirementData,
    options
  );
};

/**
 * Get service requirements
 */
export const getServiceRequirements = async (
  serviceId
) => {
  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error("Service not found");
  }

  return requirementRepository.findRequirementsByServiceId(
    serviceId
  );
};

/**
 * Update requirement
 */
export const updateRequirement = async (
  serviceId,
  requirementId,
  data
) => {
  await serviceRepository.findServiceById(serviceId);

  const requirement =
    await requirementRepository.findRequirementById(
      requirementId
    );

  if (!requirement) {
    throw new Error(
      "Requirement not found"
    );
  }

  if (requirement.serviceId !== serviceId) {
    throw new Error(
      "Requirement does not belong to this service"
    );
  }

  const finalType =
    data.type ?? requirement.type;

  const requirementData = {};

  if (data.question !== undefined) {
    requirementData.question =
      data.question;
  }

  if (data.type !== undefined) {
    requirementData.type = data.type;
  }

  if (data.required !== undefined) {
    requirementData.required =
      data.required;
  }

  if (data.sortOrder !== undefined) {
    requirementData.sortOrder =
      data.sortOrder;
  }

  if (
    finalType !== "MCQ" &&
    finalType !== "MULTIPLE_CHOICE"
  ) {
    return requirementRepository.updateRequirementWithOptions(
      requirementId,
      requirementData,
      []
    );
  }

  /**
   * If changing/updating MCQ or MULTIPLE_CHOICE
   * but options were not provided, retain
   * existing options.
   */
  if (data.options === undefined) {
    return requirementRepository.updateRequirement(
      requirementId,
      requirementData
    );
  }

  const options = data.options.map(
    (option) => ({
      value: option.value,
      label: option.label,
      sortOrder: option.sortOrder ?? 0,
    })
  );

  return requirementRepository.updateRequirementWithOptions(
    requirementId,
    requirementData,
    options
  );
};


export const deleteRequirement = async (
  serviceId,
  requirementId
) => {
  await serviceRepository.findServiceById(
    serviceId
  );

  const requirement =
    await requirementRepository.findRequirementById(
      requirementId
    );

  if (!requirement) {
    throw new Error(
      "Requirement not found"
    );
  }

  if (requirement.serviceId !== serviceId) {
    throw new Error(
      "Requirement does not belong to this service"
    );
  }

  return requirementRepository.deleteRequirement(
    requirementId
  );
};