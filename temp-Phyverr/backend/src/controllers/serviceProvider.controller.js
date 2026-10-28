import * as serviceProviderService from "../services/serviceProvider.service.js";

export const createProviderProfile = async (req, res) => {
  try {
    const providerProfile =
      await serviceProviderService.createProviderProfile(
        req.user.id,
        {
          ...req.body,
          profileImage: req.file,
        }
      );

    return res.status(201).json({
      success: true,
      message: "Service provider profile created successfully",
      data: providerProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.message ||
        "Failed to create service provider profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const getProviderProfile = async (req, res) => {
  try {
    const providerProfile =
      await serviceProviderService.getProviderProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Service provider profile fetched successfully",
      data: providerProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch service provider profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const updateProviderProfile = async (req, res) => {
  try {
    const providerProfile =
      await serviceProviderService.updateProviderProfile(
        req.user.id,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Service provider profile updated successfully",
      data: providerProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update service provider profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const getProviderDashboard = async (req, res) => {
  try {
    const dashboard =
      await serviceProviderService.getProviderDashboard(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Service provider dashboard fetched successfully",
      data: dashboard,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch service provider dashboard",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};