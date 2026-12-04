const express = require("express");
const router = express.Router();

const {
  getProperties,
  getPropertyById,
} = require("../../controllers/property/property.controller");

const {
  uploadImages,
} = require("../../controllers/property/upload.controller");

const upload = require("../../middleware/upload");

// Get all properties
router.get("/", getProperties);

// Upload property images to Cloudinary
router.post("/upload", upload.array("images", 10), uploadImages);

// Get property by ID
router.get("/:id", getPropertyById);

module.exports = router;