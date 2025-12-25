import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Middleware to protect private routes
export const protectRoute = async (req, res, next) => {
  try {
    // 1 Read token from cookies
    // When user is logged in, browser automatically sends cookies
    const token = req.cookies.jwt;

    // 2 If no token found → user is not logged in
    if (!token) {
      return res.status(401).json({
        message: "Not authorized, no token",
      });
    }

    // 3 Verify token using secret key
    // If token is fake or expired, jwt.verify will throw error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded) {
      return res.status(401).json({ message: "Unauthorized -Invalid Token" });
    }
    // decoded now contains payload:
    // { userId: "...", iat: ..., exp: ... }

    // 4 Find user from DB using ID from token
    const user = await User.findById(decoded.userId).select("-password"); // exclude password for security

    // 5 Agar user exist Nhi krrha
    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // 6 Attach logged-in user to request object
    // So next controllers can access it as req.user
    req.user = user;

    // 7 Allow request to continue to next controller (protected route k baad wali controller call hogi)
    next();
  } catch (error) {
    // If token is invalid or expired
    console.log("ProtectRoute error:", error.message);

    return res.status(401).json({
      message: "Not authorized, invalid token",
    });
  }
};
