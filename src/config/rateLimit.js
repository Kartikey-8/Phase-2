const rateLimit = require("express-rate-limit");
const logger = require("../utils/logger");

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {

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

    return req.user?.id || req.ip;
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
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

    return false;
  },
});

const sensitiveOpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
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

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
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
