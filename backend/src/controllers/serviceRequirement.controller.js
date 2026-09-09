import * as requirementService from "../services/serviceRequirement.service.js";


export const createRequirement = async (
  req,
  res
) => {
  try {
    const { serviceId } = req.params;


    const requirement =
      await requirementService.createRequirement(
        serviceId,
        req.body
      );

    return res.status(201).json({
      success: true,
      message:
        "Service requirement created successfully",
      data: requirement,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


export const getServiceRequirements = async (
  req,
  res
) => {
  try {
    const { serviceId } = req.params;

    const requirements =
      await requirementService.getServiceRequirements(
        serviceId
      );

    return res.status(200).json({
      success: true,
      data: requirements,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};


export const updateRequirement = async (
  req,
  res
) => {
  try {
    const {
      serviceId,
      requirementId,
    } = req.params;


    const requirement =
      await requirementService.updateRequirement(
        serviceId,
        requirementId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message:
        "Service requirement updated successfully",
      data: requirement,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Delete requirement
 */
export const deleteRequirement = async (
  req,
  res
) => {
  try {
    const {
      serviceId,
      requirementId,
    } = req.params;


    await requirementService.deleteRequirement(
      serviceId,
      requirementId
    );

    return res.status(200).json({
      success: true,
      message:
        "Service requirement deleted successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};