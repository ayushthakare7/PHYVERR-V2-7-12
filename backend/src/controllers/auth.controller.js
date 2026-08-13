import * as authService from "../services/auth.service.js";

export const register = async (req, res, next) => {
  try {
    const data = await authService.register(req.body);

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  const result =
    await authService.verifyEmail(
      email,
      otp
    );

  return res.status(200).json({
    success: true,
    message: "Email verified successfully",
    data: result,
  });
};

export const verifyPhone = async (req, res) => {
  const {phone} = req.body;
  const { otp } = req.body;

  const result = await authService.verifyPhone(
    phone,
    otp
  );

  return res.status(200).json({
    success: true,
    message: "Phone number verified successfully.",
    data: result,
  });
};

export const resendOtp = async (req, res, next) => {
  try {
    const data = await authService.resendOtp(req.body);

    return res.status(200).json({
      success: true,
      message: "Verification code sent successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const data = await authService.refreshToken(req.body);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const data = await authService.logout({
      refreshToken: req.body.refreshToken,
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const logoutAll = async (req, res, next) => {
  try {
    const data = await authService.logoutAll(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Logged out from all devices.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const data = await authService.getMe(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "User fetched successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const data = await authService.forgotPassword(
      req.body
    );

    return res.status(200).json({
      success: true,
      message:
        "If the account exists, a password reset code has been sent.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const data = await authService.resetPassword(
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const data = await authService.changePassword({
      userId: req.user.id,
      ...req.body,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};