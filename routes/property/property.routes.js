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

router.get("/", requirePagination, getProperties);
router.get("/mine", auth, authorize("owner", "admin"), requirePagination, getMyListings);

router.post("/upload", auth, authorize("owner", "admin"), handleUpload, uploadImages);

router.get("/:id", getPropertyById);

router.patch("/:id/images", auth, authorize("owner", "admin"), handleUpload, updatePropertyImages);

module.exports = router;
