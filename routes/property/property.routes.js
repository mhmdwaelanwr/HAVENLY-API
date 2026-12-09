const express = require("express");
const router = express.Router();

const {
  getProperties,
} = require("../../controllers/property/property.controller");

const {
  getPropertyById,
} = require("../../controllers/property/getPropertyById.controller");

const {
  uploadImages,
  updatePropertyImages,
} = require("../../controllers/property/upload.controller");

const upload = require("../../middlewares/multer.middleware");

const handleUpload = (req, res, next) => {
  upload.array("images", 10)(req, res, (err) => {
    if (err) {
      err.status = 400;
      return next(err);
    }
    next();
  });
};

router.get("/", getProperties);

router.post("/upload", handleUpload, uploadImages);

router.get("/:id", getPropertyById);

router.patch("/:id/images", handleUpload, updatePropertyImages);

module.exports = router;