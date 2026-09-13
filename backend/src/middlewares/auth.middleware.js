import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization header",
      });
    }

    const payload = verifyAccessToken(token);
console.log("JWT PAYLOAD:", payload);
    req.user = {
      id: payload.userId,
      role: payload.role,
    };
console.log("REQ.USER:", req.user);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

export const adminOnly = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check authorization header
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // 2. Extract Bearer token
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization header",
      });
    }

    // 3. Verify JWT
    const payload = verifyAccessToken(token);

    console.log("JWT PAYLOAD:", payload);

    // 4. Make sure user information exists
    if (!payload?.userId || !payload?.role) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }

    // 5. Attach authenticated user
    req.user = {
      id: payload.userId,
      role: payload.role,
    };

    console.log("REQ.USER:", req.user);

    // 6. Check admin role
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    // 7. Continue only if ADMIN
    next();
  } catch (error) {
    console.error("Admin authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};