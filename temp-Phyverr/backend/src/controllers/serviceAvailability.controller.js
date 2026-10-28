import * as availabilityService from "../services/serviceAvailability.service.js";

export const createAvailability = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const availability =
      await availabilityService.createAvailability(
        serviceId,
        req.body
      );

    return res.status(201).json({
      success: true,
      message: "Service availability created successfully",
      data: availability,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getServiceAvailability = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const availability =
      await availabilityService.getServiceAvailability(
        serviceId
      );

    return res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateAvailability = async (req, res) => {
  try {
    const { serviceId, availabilityId } = req.params;

    const availability =
      await availabilityService.updateAvailability(
        serviceId,
        availabilityId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Service availability updated successfully",
      data: availability,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteAvailability = async (req, res) => {
  try {
    const { serviceId, availabilityId } = req.params;

    await availabilityService.deleteAvailability(
      serviceId,
      availabilityId
    );

    return res.status(200).json({
      success: true,
      message: "Service availability deleted successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};