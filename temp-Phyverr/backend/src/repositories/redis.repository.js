import redis from "../config/redis.js";

const REGISTER_PREFIX = "phyverr:register:";
const OTP_PREFIX = "phyverr:otp:";

const REGISTER_TTL = 600;
const OTP_TTL = 600;
const MAX_OTP_ATTEMPTS = 5;

export const savePendingRegistration = async (
  email,
  data
) => {
  await redis.set(
    `${REGISTER_PREFIX}${email}`,
    JSON.stringify(data),
    {
      EX: REGISTER_TTL,
    }
  );
};

export const getPendingRegistration = async (
  email
) => {
  const data = await redis.get(
    `${REGISTER_PREFIX}${email}`
  );

  if (!data) {
    return null;
  }

  return JSON.parse(data);
};

export const deletePendingRegistration = async (
  email
) => {
  await redis.del(
    `${REGISTER_PREFIX}${email}`
  );
};

export const saveOtp = async (
  email,
  otpHash
) => {
  await redis.set(
    `${OTP_PREFIX}${email}`,
    JSON.stringify({
      otpHash,
      attempts: 0,
    }),
    {
      EX: OTP_TTL,
    }
  );
};

export const getOtp = async (
  email
) => {
  const data = await redis.get(
    `${OTP_PREFIX}${email}`
  );

  if (!data) {
    return null;
  }

  return JSON.parse(data);
};

export const incrementOtpAttempts = async (
  email
) => {
  const key = `${OTP_PREFIX}${email}`;

  const data = await redis.get(key);

  if (!data) {
    return null;
  }

  const otpData = JSON.parse(data);

  otpData.attempts += 1;

  if (
    otpData.attempts >= MAX_OTP_ATTEMPTS
  ) {
    await redis.del(key);

    return null;
  }

  const ttl = await redis.ttl(key);

  await redis.set(
    key,
    JSON.stringify(otpData),
    {
      EX: ttl > 0 ? ttl : OTP_TTL,
    }
  );

  return otpData.attempts;
};

export const deleteOtp = async (
  email
) => {
  await redis.del(
    `${OTP_PREFIX}${email}`
  );
};