const rateLimit = require("express-rate-limit");
const logger = require("../utils/logger");

// Global rate limiter - applies to all requests
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting for health check or specific routes
    return req.path === "/health";
  },
  handler: (req, res) => {
    logger.warn(
      `Rate limit exceeded for IP: ${req.ip}, Path: ${req.path}`
    );
    return res.status(429).json({
      success: false,
      message: "Too many requests, please try again later.",
    });
  },
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise use IP
    return req.user?.id || req.ip;
  },
});

// Strict rate limiter - for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many login attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(
      `Auth rate limit exceeded for IP: ${req.ip}, Path: ${req.path}`
    );
    return res.status(429).json({
      success: false,
      message: "Too many login attempts, please try again after 15 minutes.",
    });
  },
  skip: (req) => {
    // You can add conditions to skip certain requests
    return false;
  },
});

// Moderate rate limiter - for sensitive endpoints (create, update, delete)
const sensitiveOpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 requests per windowMs
  message: "Too many requests for this operation, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(
      `Sensitive operation rate limit exceeded for IP: ${req.ip}, Path: ${req.path}`
    );
    return res.status(429).json({
      success: false,
      message: "Too many requests for this operation, please try again later.",
    });
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

// Upload rate limiter - for file uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 uploads per hour
  message: "Too many file uploads, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(
      `Upload rate limit exceeded for IP: ${req.ip}, User: ${req.user?.id}`
    );
    return res.status(429).json({
      success: false,
      message: "Too many uploads. Please try again after 1 hour.",
    });
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

module.exports = {
  globalLimiter,
  authLimiter,
  sensitiveOpLimiter,
  uploadLimiter,
};
