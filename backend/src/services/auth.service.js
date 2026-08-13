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
import { generateAuthTokens } from "./token.service.js";

const REGISTER_PREFIX = "email_verification:";
const PASSWORD_RESET_PREFIX = "password_reset:";
const PHONE_VERIFICATION_PREFIX='phone_verification:'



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

const getEmailOtpKey = (prefix, email) => {
  return `${prefix}${email.toLowerCase()}`;
};
const getPhoneOtpKey = (prefix, email) => {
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

  const passwordHash = await hashPassword(password);


await redisRepository.savePendingRegistration(
  email,
  {
    username,
    email,
    phone: phone || null,
    passwordHash,
    role: role || "CLIENT",
  }
);

const emailOtpKey = getEmailOtpKey(
  REGISTER_PREFIX,
  email
);

const emailOtp = await generateAndStoreOtp(
  emailOtpKey
);

const phoneOtpKey = getPhoneOtpKey(
  PHONE_VERIFICATION_PREFIX,
  phone
);

const phoneOtp = await generateAndStoreOtp(
  phoneOtpKey
);

console.log('phone otp:', phoneOtp);

await sendEmailVerificationOtp(
  email,
  emailOtp
);

return {
  emailVerificationRequired: true,
};
};

/*
|--------------------------------------------------------------------------
| VERIFY EMAIL
|--------------------------------------------------------------------------
*/

export const verifyEmail = async (
  email,
  otp
) => {
  console.log("VERIFY EMAIL");
  console.log("Email received:", email);

  const pendingRegistration =
    await redisRepository.getPendingRegistration(
      email
    );

  console.log(
    "Pending registration:",
    pendingRegistration
  );

  if (!pendingRegistration) {
    throw new Error(
      "Registration expired or not found"
    );
  }

const emailOtpKey =
  `email_verification:${email}`;

const isValid = await verifyStoredOtp(
  emailOtpKey,
  otp
);

  if (!isValid) {
    throw new Error(
      "Invalid or expired OTP"
    );
  }

  const existingUser =
    await authRepository.findUserByEmail(
      email
    );

  if (existingUser) {
    throw new Error(
      "User already exists"
    );
  }

  const user =
    await authRepository.createUser({
      username: pendingRegistration.username,
      email: pendingRegistration.email,
      phone: pendingRegistration.phone,
      passwordHash:
        pendingRegistration.passwordHash,
      role: pendingRegistration.role,
    });

const userId=user.id


  await authRepository.markEmailVerified(userId);
  await redisRepository.deletePendingRegistration(
    email
  );

  return {
    user,
    emailVerified: true,
    phoneVerified: false,
    phoneVerificationRequired: true,
  };
};

export const verifyPhone = async (
  phone,
  otp
) => {
  const user =
    await authRepository.findUserByPhone(phone);

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.emailVerified) {
    throw new Error(
      "Please verify your email first"
    );
  }

  if (user.phoneVerified) {
    throw new Error(
      "Phone number is already verified"
    );
  }

 const phoneOtpKey =
  `phone_verification:${phone}`;

  const isValid = await verifyStoredOtp(
    phoneOtpKey,
    otp
  );

  if (!isValid) {
    throw new Error(
      "Invalid or expired phone OTP"
    );
  }
const userId=user.id;
  const updatedUser =
    await authRepository.updateUser(
      userId,
      {
        phoneVerified: true,
      }
    );

const tokens =
  generateAuthTokens(updatedUser);

  return {
  user: updatedUser,
  emailVerified:
    updatedUser.emailVerified,
  phoneVerified:
    updatedUser.phoneVerified,
  verificationComplete: true,
  tokens,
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