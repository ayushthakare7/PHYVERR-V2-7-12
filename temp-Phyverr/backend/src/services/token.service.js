import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.js";

export const generateAuthTokens = (user) => {
  const accessToken =
    generateAccessToken({
      sub: user.id,
      role: user.role,
      type: "access",
    });

  const refreshToken =
    generateRefreshToken({
      sub: user.id,
      type: "refresh",
    });

  return {
    accessToken,
    refreshToken,
  };
};