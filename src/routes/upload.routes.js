const express = require("express");

const { uploadImages } = require("../controllers/upload.controller");

const authMiddleware = require("../middleware/auth.middleware");

const { uploadMultipleImages } = require("../middleware/upload.middleware");

const { uploadLimiter } = require("../config/rateLimit");

const router = express.Router();

router.post("/images", uploadLimiter, authMiddleware, uploadMultipleImages, uploadImages);

module.exports = router;
  