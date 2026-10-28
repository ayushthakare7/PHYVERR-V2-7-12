import * as taxProfileService from "../services/taxProfile.service.js";

export const createTaxProfile = async (req, res) => {
  try {
    const taxProfile = await taxProfileService.createTaxProfile(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Tax profile created successfully",
      data: taxProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to create tax profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const getTaxProfile = async (req, res) => {
  try {
    const taxProfile = await taxProfileService.getTaxProfile(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Tax profile fetched successfully",
      data: taxProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch tax profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const updateTaxProfile = async (req, res) => {
  try {
    const taxProfile = await taxProfileService.updateTaxProfile(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Tax profile updated successfully",
      data: taxProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update tax profile",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const verifyTaxProfile = async (req, res) => {
  try {
    const taxProfile =
      await taxProfileService.verifyTaxProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "GST verified successfully",
      data: taxProfile,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to verify GST",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};