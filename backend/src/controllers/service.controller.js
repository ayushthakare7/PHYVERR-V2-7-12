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

// Admin: get pending services
export const getPendingServices = async (req, res) => {
  try {
    const services = await serviceService.getPendingServices();

    return res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Admin: get complete service
export const getServiceForAdmin = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service =
      await serviceService.getServiceForAdmin(serviceId);

    return res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    const statusCode =
      error.message === "Service not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};


// Admin: approve service
export const approveService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service =
      await serviceService.approveService(serviceId);

    return res.status(200).json({
      success: true,
      message: "Service approved successfully",
      data: service,
    });
  } catch (error) {
    const statusCode =
      error.message === "Service not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};


// Admin: reject service
export const rejectService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service =
      await serviceService.rejectService(
        serviceId,
        req.body.reason
      );

    return res.status(200).json({
      success: true,
      message: "Service rejected successfully",
      data: service,
    });
  } catch (error) {
    const statusCode =
      error.message === "Service not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};