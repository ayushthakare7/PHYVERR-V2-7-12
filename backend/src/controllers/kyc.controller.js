import * as kycService from "../services/kyc.service.js";

export const createKyc = async (req, res) => {
  try {
    const kyc = await kycService.createKyc(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "KYC submitted successfully",
      data: kyc,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to submit KYC",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const getKyc = async (req, res) => {
  try {
    const kyc = await kycService.getKyc(req.user.id);

    return res.status(200).json({
      success: true,
      message: "KYC details fetched successfully",
      data: kyc,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch KYC details",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const updateKyc = async (req, res) => {
  try {
    const kyc = await kycService.updateKyc(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "KYC resubmitted successfully",
      data: kyc,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update KYC",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const getKycStatus = async (req, res) => {
  try {
    const kycStatus = await kycService.getKycStatus(req.user.id);

    return res.status(200).json({
      success: true,
      message: "KYC status fetched successfully",
      data: kycStatus,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch KYC status",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};

export const verifyKyc = async (req, res) => {
  try {
    const kyc = await kycService.verifyKyc(req.user.id);

    return res.status(200).json({
      success: true,
      message: "KYC verified successfully",
      data: kyc,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to verify KYC",
      code: error.code || "INTERNAL_SERVER_ERROR",
    });
  }
};