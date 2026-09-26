import * as clientProfileService from "../services/clientProfile.service.js";

/**
 * Create client profile
 */
export const createClientProfile = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const profile =
      await clientProfileService.createClientProfile(
        userId,
        req.body
      );

    return res.status(201).json({
      success: true,
      message: "Client profile created successfully",
      data: {
        profile,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get client profile
 */
export const getClientProfile = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const profile =
      await clientProfileService.getClientProfile(
        userId
      );

    return res.status(200).json({
      success: true,
      data: {
        profile,
      },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update client profile
 */
export const updateClientProfile = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const profile =
      await clientProfileService.updateClientProfile(
        userId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Client profile updated successfully",
      data: {
        profile,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Create / update client location
 */
export const upsertClientLocation = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const location =
      await clientProfileService.upsertClientLocation(
        userId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Client location saved successfully",
      data: {
        location,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get client location
 */
export const getClientLocation = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const location =
      await clientProfileService.getClientLocation(
        userId
      );

    return res.status(200).json({
      success: true,
      data: {
        location,
      },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Delete client location
 */
export const deleteClientLocation = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    await clientProfileService.deleteClientLocation(
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Client location deleted successfully",
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};