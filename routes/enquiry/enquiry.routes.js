const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/authorize.middleware");
const enquiryRateLimit = require("../../middlewares/enquiryRateLimit");
const {
  createEnquiry,
  getOwnerEnquiries,
  getAllEnquiries,
  updateEnquiryStatus,
} = require("../../controllers/enquiry/enquiry.controller");

const enquiry_router = express.Router();

enquiry_router.post("/", enquiryRateLimit(), createEnquiry);
enquiry_router.get("/mine", auth, authorize("owner"), getOwnerEnquiries);
enquiry_router.get("/", auth, authorize("admin"), getAllEnquiries);
enquiry_router.patch(
  "/:id/status",
  auth,
  authorize("owner", "admin"),
  updateEnquiryStatus,
);

module.exports = enquiry_router;
