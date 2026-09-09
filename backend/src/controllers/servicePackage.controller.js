import * as servicePackageService
  from "../services/servicePackage.service.js";


/**
 * Create service package
 */
export const createPackage = async (
  req,
  res
) => {

  try {

    const { serviceId } =
      req.params;

    const servicePackage =
      await servicePackageService
        .createServicePackage(
          serviceId,
          req.body
        );

    return res.status(201).json({
      success: true,

      message:
        "Service package created successfully",

      data: servicePackage,
    });

  } catch (error) {

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


/**
 * Get service packages
 */
export const getPackages = async (
  req,
  res
) => {

  try {

    const { serviceId } =
      req.params;

    const packages =
      await servicePackageService
        .getServicePackages(
          serviceId
        );

    return res.status(200).json({
      success: true,
      data: packages,
    });

  } catch (error) {

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


/**
 * Update service package
 */
export const updatePackage = async (
  req,
  res
) => {

  try {

    const {
      serviceId,
      packageId,
    } = req.params;

    const servicePackage =
      await servicePackageService
        .updateServicePackage(
          serviceId,
          packageId,
          req.body
        );

    return res.status(200).json({
      success: true,

      message:
        "Service package updated successfully",

      data: servicePackage,
    });

  } catch (error) {

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


/**
 * Delete service package
 */
export const deletePackage = async (
  req,
  res
) => {

  try {

    const {
      serviceId,
      packageId,
    } = req.params;

    await servicePackageService
      .deleteServicePackage(
        serviceId,
        packageId
      );

    return res.status(200).json({
      success: true,

      message:
        "Service package deleted successfully",
    });

  } catch (error) {

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};