import {
  createServiceLocation,
  updateServiceLocation,
} from "../services/location.service.js";

export const createLocation = async (req, res) => {
  try {
    const serviceId = req.params.serviceId;

    const location = await createServiceLocation({
      serviceId,
      location: req.body,
    });

    return res.status(201).json({
      success: true,
      message: "Service location created successfully",
      data: location,
    });
  } catch (error) {
    console.error("Create location error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateLocation = async (req, res) => {
  try {
    const serviceId = req.params.serviceId;

    const location = await updateServiceLocation({
      serviceId,
      location: req.body,
    });

    return res.status(200).json({
      success: true,
      message: "Service location updated successfully",
      data: location,
    });
  } catch (error) {
    console.error("Update location error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};