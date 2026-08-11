import crypto from "crypto";

import * as authRepository from "../repositories/auth.repository.js";
import * as redisRepository from "../repositories/redis.repository.js";

import {
  hashPassword,
  verifyPassword,
} from "../utils/password.js";

import {
  generateAndStoreOtp,
  verifyStoredOtp,
  removeOtp,
} from "./otp.service.js";

import {
  sendEmailVerificationOtp,
  sendPasswordResetOtp,
} from "./email.service.js";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

const REGISTER_PREFIX = "email_verification:";
const PASSWORD_RESET_PREFIX = "password_reset:";

const REFRESH_TOKEN_DAYS = 30;

const createError = (
  message,
  statusCode = 400
) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

const getRefreshTokenExpiry = () => {
  const date = new Date();

  date.setDate(
    date.getDate() + REFRESH_TOKEN_DAYS
  );

  return date;
};

const sanitizeUser = (user) => {
  const {
    passwordHash,
    ...safeUser
  } = user;

  return safeUser;
};

const getOtpKey = (prefix, email) => {
  return `${prefix}${email.toLowerCase()}`;
};

/*
|--------------------------------------------------------------------------
| REGISTER
|--------------------------------------------------------------------------
*/

export const register = async ({
  username,
  email,
  password,
  phone,
  role,
}) => {
  const existingUsername =
    await authRepository.findUserByUsername(
      username
    );

  if (existingUsername) {
    throw createError(
      "Username is already taken",
      409
    );
  }

  const existingEmail =
    await authRepository.findUserByEmail(
      email
    );

  if (existingEmail) {
    throw createError(
      "Email is already registered",
      409
    );
  }

  if (phone) {
    const existingPhone =
      await authRepository.findUserByPhone(
        phone
      );

    if (existingPhone) {
      throw createError(
        "Phone number is already registered",
        409
      );
    }
  }

  const passwordHash =
    await hashPassword(password);

  const user =
    await authRepository.createUser({
      username,
      email,
      passwordHash,
      phone: phone || null,
      role: role || "CLIENT",
    });

  const otpKey = getOtpKey(
    REGISTER_PREFIX,
    email
  );

  const otp =
    await generateAndStoreOtp(otpKey);

  await sendEmailVerificationOtp(
    email,
    otp
  );

  return {
    user: sanitizeUser(user),
    emailVerificationRequired: true,
  };
};

/*
|--------------------------------------------------------------------------
| VERIFY EMAIL
|--------------------------------------------------------------------------
*/

export const verifyEmail = async ({
  email,
  otp,
}) => {
  const user =
    await authRepository.findUserByEmail(
      email
    );

  if (!user) {
    throw createError(
      "Invalid verification request",
      400
    );
  }

  if (user.emailVerified) {
    return {
      emailVerified: true,
    };
  }

  const otpKey = getOtpKey(
    REGISTER_PREFIX,
    email
  );

  await verifyStoredOtp(
    otpKey,
    otp
  );

  const updatedUser =
    await authRepository.markEmailVerified(
      user.id
    );

  return {
    emailVerified: true,
    user: sanitizeUser(updatedUser),
  };
};

/*
|--------------------------------------------------------------------------
| RESEND OTP
|--------------------------------------------------------------------------
*/

export const resendOtp = async ({
  email,
}) => {
  const user =
    await authRepository.findUserByEmail(
      email
    );

  if (!user) {
    return {
      sent: true,
    };
  }

  if (user.emailVerified) {
    throw createError(
      "Email is already verified",
      400
    );
  }

  const otpKey = getOtpKey(
    REGISTER_PREFIX,
    email
  );

  await removeOtp(otpKey);

  const otp =
    await generateAndStoreOtp(otpKey);

  await sendEmailVerificationOtp(
    email,
    otp
  );

  return {
    sent: true,
  };
};

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

export const login = async ({
  identifier,
  password,
}) => {
  const user =
    await authRepository
      .findUserByEmailOrUsername(
        identifier
      );

  if (!user) {
    throw createError(
      "Invalid email/username or password",
      401
    );
  }

  const passwordValid =
    await verifyPassword(
      password,
      user.passwordHash
    );

  if (!passwordValid) {
    throw createError(
      "Invalid email/username or password",
      401
    );
  }

  if (user.status === "SUSPENDED") {
    throw createError(
      "Account is suspended",
      403
    );
  }

  if (user.status === "DELETED") {
    throw createError(
      "Account no longer exists",
      403
    );
  }

  if (!user.emailVerified) {
    throw createError(
      "Please verify your email before logging in",
      403
    );
  }

  const accessToken =
    generateAccessToken({
      userId: user.id,
      role: user.role,
    });

  const refreshToken =
    generateRefreshToken({
      userId: user.id,
      role: user.role,
      jti: crypto.randomUUID(),
    });

  const tokenHash =
    hashToken(refreshToken);

  await authRepository.createSession({
    userId: user.id,
    tokenHash,
    expiresAt: getRefreshTokenExpiry(),
  });

  const updatedUser =
    await authRepository.updateLastLogin(
      user.id
    );

  return {
    user: sanitizeUser(updatedUser),
    accessToken,
    refreshToken,
  };
};

/*
|--------------------------------------------------------------------------
| REFRESH TOKEN
|--------------------------------------------------------------------------
*/

export const refreshToken = async ({
  refreshToken,
}) => {
  let payload;

  try {
    payload =
      verifyRefreshToken(refreshToken);
  } catch {
    throw createError(
      "Invalid or expired refresh token",
      401
    );
  }

  const tokenHash =
    hashToken(refreshToken);

  const session =
    await authRepository
      .findSessionByTokenHash(
        tokenHash
      );

  if (!session) {
    throw createError(
      "Session is invalid or expired",
      401
    );
  }

  if (
    session.expiresAt <= new Date()
  ) {
    await authRepository.deleteSession(
      session.id
    );

    throw createError(
      "Session has expired",
      401
    );
  }

  if (
    session.userId !== payload.userId
  ) {
    throw createError(
      "Invalid session",
      401
    );
  }

  const user = session.user;

  if (user.status !== "ACTIVE") {
    throw createError(
      "Account is not active",
      403
    );
  }

  const newAccessToken =
    generateAccessToken({
      userId: user.id,
      role: user.role,
    });

  const newRefreshToken =
    generateRefreshToken({
      userId: user.id,
      role: user.role,
      jti: crypto.randomUUID(),
    });

  const newTokenHash =
    hashToken(newRefreshToken);

  await authRepository.deleteSession(
    session.id
  );

  await authRepository.createSession({
    userId: user.id,
    tokenHash: newTokenHash,
    expiresAt: getRefreshTokenExpiry(),
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
*/

export const logout = async ({
  refreshToken,
}) => {
  if (!refreshToken) {
    return {
      loggedOut: true,
    };
  }

  const tokenHash =
    hashToken(refreshToken);

  const session =
    await authRepository
      .findSessionByTokenHash(
        tokenHash
      );

  if (session) {
    await authRepository.deleteSession(
      session.id
    );
  }

  return {
    loggedOut: true,
  };
};

/*
|--------------------------------------------------------------------------
| LOGOUT ALL
|--------------------------------------------------------------------------
*/

export const logoutAll = async (
  userId
) => {
  await authRepository.deleteAllUserSessions(
    userId
  );

  return {
    loggedOut: true,
  };
};

/*
|--------------------------------------------------------------------------
| GET ME
|--------------------------------------------------------------------------
*/

export const getMe = async (
  userId
) => {
  const user =
    await authRepository.findUserById(
      userId
    );

  if (!user) {
    throw createError(
      "User not found",
      404
    );
  }

  return {
    user: sanitizeUser(user),
  };
};

/*
|--------------------------------------------------------------------------
| FORGOT PASSWORD
|--------------------------------------------------------------------------
*/

export const forgotPassword = async ({
  email,
}) => {
  const user =
    await authRepository.findUserByEmail(
      email
    );

  if (!user) {
    return {
      sent: true,
    };
  }

  const otpKey = getOtpKey(
    PASSWORD_RESET_PREFIX,
    email
  );

  await removeOtp(otpKey);

  const otp =
    await generateAndStoreOtp(
      otpKey
    );

  await sendPasswordResetOtp(
    email,
    otp
  );

  return {
    sent: true,
  };
};

/*
|--------------------------------------------------------------------------
| RESET PASSWORD
|--------------------------------------------------------------------------
*/

export const resetPassword = async ({
  email,
  otp,
  newPassword,
}) => {
  const user =
    await authRepository.findUserByEmail(
      email
    );

  if (!user) {
    throw createError(
      "Invalid password reset request",
      400
    );
  }

  const otpKey = getOtpKey(
    PASSWORD_RESET_PREFIX,
    email
  );

  await verifyStoredOtp(
    otpKey,
    otp
  );

  const passwordHash =
    await hashPassword(newPassword);

  await authRepository.updateUser(
    user.id,
    {
      passwordHash,
    }
  );

  await authRepository.deleteAllUserSessions(
    user.id
  );

  return {
    passwordReset: true,
  };
};

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
*/

export const changePassword = async ({
  userId,
  currentPassword,
  newPassword,
}) => {
  const user =
    await authRepository.findUserById(
      userId
    );

  if (!user) {
    throw createError(
      "User not found",
      404
    );
  }

  const validPassword =
    await verifyPassword(
      currentPassword,
      user.passwordHash
    );

  if (!validPassword) {
    throw createError(
      "Current password is incorrect",
      401
    );
  }

  const passwordHash =
    await hashPassword(newPassword);

  await authRepository.updateUser(
    userId,
    {
      passwordHash,
    }
  );

  await authRepository.deleteAllUserSessions(
    userId
  );

  return {
    passwordChanged: true,
  };
};