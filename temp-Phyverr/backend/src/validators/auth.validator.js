import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password must not exceed 100 characters")
  .regex(
    /[A-Z]/,
    "Password must contain at least one uppercase letter"
  )
  .regex(
    /[a-z]/,
    "Password must contain at least one lowercase letter"
  )
  .regex(
    /[0-9]/,
    "Password must contain at least one number"
  )
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character"
  );

const emailSchema = z
  .string()
  .trim()
  .email("Invalid email address")
  .transform((email) => email.toLowerCase());

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must not exceed 30 characters")
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can only contain letters, numbers and underscores"
  );

const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be exactly 6 digits");

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\+?[1-9]\d{9,14}$/,
    "Invalid phone number"
  )
  .optional();

const roleSchema = z
  .enum(["CLIENT", "HOST"])
  .default("CLIENT");

/*
|--------------------------------------------------------------------------
| REGISTER
|--------------------------------------------------------------------------
*/

export const registerSchema = z
  .object({
    username: usernameSchema,

    email: emailSchema,

    password: passwordSchema,

    phone: phoneSchema,

    role: roleSchema,
  })
  .strict();

/*
|--------------------------------------------------------------------------
| VERIFY EMAIL
|--------------------------------------------------------------------------
*/

export const verifyEmailSchema = z
  .object({
    email: emailSchema,

    otp: otpSchema,
  })
  .strict();

/*
|--------------------------------------------------------------------------
| RESEND OTP
|--------------------------------------------------------------------------
*/

export const resendOtpSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

export const loginSchema = z
  .object({
    identifier: z
      .string()
      .trim()
      .min(
        1,
        "Email or username is required"
      ),

    password: z
      .string()
      .min(
        1,
        "Password is required"
      ),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| REFRESH TOKEN
|--------------------------------------------------------------------------
*/

export const refreshTokenSchema = z
  .object({
    refreshToken: z
      .string()
      .trim()
      .min(
        1,
        "Refresh token is required"
      ),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| FORGOT PASSWORD
|--------------------------------------------------------------------------
*/

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

/*
|--------------------------------------------------------------------------
| RESET PASSWORD
|--------------------------------------------------------------------------
*/

export const resetPasswordSchema = z
  .object({
    email: emailSchema,

    otp: otpSchema,

    newPassword: passwordSchema,
  })
  .strict();

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
*/

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(
        1,
        "Current password is required"
      ),

    newPassword: passwordSchema,
  })
  .strict();

export const verifyPhoneSchema = z
  .object({
    phone: phoneSchema,
    otp: otpSchema,
  })
  .strict();