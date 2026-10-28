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

const parseCoordinate = (value, min, max) => {
  if (value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : NaN;
};

// Public marketplace catalogue. No authentication is required to browse.
export const getPublicServices = async (req, res) => {
  try {
    const latitude = parseCoordinate(req.query.latitude, -90, 90);
    const longitude = parseCoordinate(req.query.longitude, -180, 180);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({
        success: false,
        message: "Latitude or longitude is invalid",
      });
    }

    if ((latitude == null) !== (longitude == null)) {
      return res.status(400).json({
        success: false,
        message: "Provide both latitude and longitude to find nearby services",
      });
    }

    const serviceType = req.query.serviceType;
    if (serviceType && !["REMOTE", "PHYSICAL"].includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: "serviceType must be REMOTE or PHYSICAL",
      });
    }

    const search = typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 120)
      : "";

    const services = await serviceService.getPublicServices({
      search,
      categoryId: typeof req.query.categoryId === "string" ? req.query.categoryId : undefined,
      subcategoryId: typeof req.query.subcategoryId === "string" ? req.query.subcategoryId : undefined,
      serviceType,
      latitude,
      longitude,
    });

    return res.status(200).json({
      success: true,
      data: { services },
    });
  } catch (error) {
    console.error("Get public services error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve services right now",
    });
  }
};

export const getPublicServiceById = async (req, res) => {
  try {
    const latitude = parseCoordinate(req.query.latitude, -90, 90);
    const longitude = parseCoordinate(req.query.longitude, -180, 180);

    if (Number.isNaN(latitude) || Number.isNaN(longitude) ||
      ((latitude == null) !== (longitude == null))) {
      return res.status(400).json({
        success: false,
        message: "Provide valid latitude and longitude together",
      });
    }

    const service = await serviceService.getPublicServiceById(
      req.params.serviceId,
      { latitude, longitude },
    );

    return res.status(200).json({
      success: true,
      data: { service },
    });
  } catch (error) {
    const statusCode = error.statusCode || (error.message === "Service not found" ? 404 : 500);
    return res.status(statusCode).json({
      success: false,
      message: statusCode === 404 ? "Service not found or not available in your area" : "Unable to retrieve service right now",
    });
  }
};
