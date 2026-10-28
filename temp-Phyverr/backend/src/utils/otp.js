import bcrypt from "bcrypt";

export const generateOtp = () => {
  return Math.floor(
    100000 + Math.random() * 900000
  ).toString();
};

export const hashOtp = async (otp) => {
  return bcrypt.hash(otp, 10);
};

export const verifyOtp = async (
  otp,
  otpHash
) => {
  if (
    typeof otp !== "string" ||
    typeof otpHash !== "string"
  ) {
    return false;
  }

  return bcrypt.compare(
    otp,
    otpHash
  );
};