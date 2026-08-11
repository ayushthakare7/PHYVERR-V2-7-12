import {
  saveOtp,
  getOtp,
  deleteOtp,
  incrementOtpAttempts,
} from "../repositories/redis.repository.js";

import {
  generateOtp,
  hashOtp,
  verifyOtp,
} from "../utils/otp.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const generateAndStoreOtp = async (key) => {
  const otp = generateOtp();

  const otpHash = await hashOtp(otp);

  await saveOtp(key, {
    otpHash,
    attempts: 0,
  });

  return otp;
};

export const verifyStoredOtp = async (
  key,
  otp
) => {
  const storedOtp = await getOtp(key);


  if (!storedOtp) {
    throw createError(
      "OTP is invalid or expired",
      400
    );
  }

  const isValid = await verifyOtp(
    otp,
    storedOtp.otpHash.otpHash
  );

  if (!isValid) {
    const attempts =
      await incrementOtpAttempts(key);

    if (attempts === null) {
      throw createError(
        "Maximum OTP attempts exceeded",
        429
      );
    }

    throw createError(
      "Invalid OTP",
      400
    );
  }

  await deleteOtp(key);

  return true;
};

export const removeOtp = async (key) => {
  await deleteOtp(key);
};