import * as serviceService from "../services/service.service.js";
import * as serviceProviderRepository
  from "../repositories/serviceProvider.repository.js";

export const createService = async (req, res) => {
  try {
    const userId = req.user.id;

    const providerProfile =
      await serviceProviderRepository.findProviderProfileByUserId(userId);

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Service provider profile not found",
      });
    }

    const service = await serviceService.createNewService({
      ...req.body,
      
      providerId: providerProfile.id,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    console.error("Create service error:", error);

    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
    });
  }
};