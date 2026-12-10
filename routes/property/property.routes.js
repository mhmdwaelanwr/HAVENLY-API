const express = require("express");
const router = express.Router();

const {
  getProperties,
  getMyListings,
} = require("../../controllers/property/property.controller");
const { requirePagination } = require("../../utils/pagination");

const {
  getPropertyById,
} = require("../../controllers/property/getPropertyById.controller");

const {
  uploadImages,
  updatePropertyImages,
} = require("../../controllers/property/upload.controller");

const auth = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/authorize.middleware");
const { parsePropertyImages } = require("../../middlewares/multer.middleware");
const { requirePropertyId, requireOwnedProperty } = require("../../middlewares/propertyOwnership.middleware");
const handleUpload = parsePropertyImages(10);

router.get("/", requirePagination, getProperties);
router.get("/mine", auth, authorize("owner", "admin"), requirePagination, getMyListings);

router.post("/upload", auth, authorize("owner", "admin"), handleUpload, uploadImages);

router.get("/:id", getPropertyById);

router.patch(
  "/:id/images", auth, authorize("owner", "admin"), requirePropertyId, requireOwnedProperty,
  handleUpload, updatePropertyImages,
);

module.exports = router;
