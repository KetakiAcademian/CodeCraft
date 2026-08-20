import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

/**
 * Middleware to protect private API routes requiring JWT authentication.
 * 
 * Flow:
 * Step 1: Extracts Bearer token from HTTP Authorization header.
 * Step 2: Verifies JWT token signature against JWT_SECRET.
 * Step 3: Looks up corresponding User document in MongoDB excluding passwordHash.
 * Step 4: Checks if user account is blocked by an admin (returns 403 Forbidden if blocked).
 * Step 5: Calls next() to allow request to proceed to route controller.
 */
export const protect = async (req, res, next) => {
  let token;

  // Check if request header contains Bearer token (Format: "Bearer <jwt_token>")
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Step 1: Extract token string after "Bearer "
      token = req.headers.authorization.split(' ')[1];

      // Step 2: Verify token signature and decode user payload
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret_dev_key');

      // Step 3: Find user in MongoDB by decoded ID (exclude passwordHash)
      req.user = await User.findById(decoded.id).select('-passwordHash');

      // Reject if user document no longer exists in MongoDB
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user no longer exists.',
        });
      }

      // Step 4: Block request immediately if user was blocked by admin
      if (req.user.isBlocked) {
        return res.status(403).json({
          success: false,
          isBlocked: true,
          message: 'Account has been suspended/blocked by administrator.',
        });
      }

      // Step 5: Token valid & user active -> proceed to controller
      return next();
    } catch (error) {
      // Invalid or expired token -> reject with 401
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed or expired.',
      });
    }
  }

  // Missing Authorization header or Bearer token -> reject with 401
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, missing Bearer token.',
    });
  }
};

/**
 * Optional authentication middleware.
 * Attaches req.user if a valid token is supplied, otherwise allows guest access (req.user = null).
 */
export const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret_dev_key');
      req.user = await User.findById(decoded.id).select('-passwordHash');
    } catch (error) {
      req.user = null;
    }
  }

  next();
};
