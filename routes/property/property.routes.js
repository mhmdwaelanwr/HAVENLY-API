const express = require("express");
const router = express.Router();

const {
  getProperties,
  getPropertyById,
} = require("../../controllers/property/property.controller");

const {
  uploadImages,
} = require("../../controllers/property/upload.controller");

const upload = require("../../middlewares/upload");


router.get("/", getProperties);


router.post("/upload", upload.array("images", 10), uploadImages);

router.get("/:id", getPropertyById);

module.exports = router;