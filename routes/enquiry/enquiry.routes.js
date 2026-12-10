const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/authorize.middleware");
const { createEnquiryRateLimit, enquiryClientIp } = require("../../middlewares/enquiryRateLimit.middleware");
const { requirePagination } = require("../../utils/pagination");
const {
  createEnquiry, getOwnerEnquiries, getAllEnquiries, updateEnquiryStatus,
} = require("../../controllers/enquiry/enquiry.controller");

const enquiry_router = express.Router();

const limitEnquirySubmissions = createEnquiryRateLimit({
  scope: "enquiry-submissions",
  limit: 5,
  keyForRequest: enquiryClientIp,
  message: "Too many enquiry submissions. Try again shortly.",
});
const limitEnquiryManagement = createEnquiryRateLimit({
  scope: "enquiry-management",
  limit: 30,
  keyForRequest: req => req.user._id,
  message: "Too many enquiry requests. Try again shortly.",
});

enquiry_router.post("/", limitEnquirySubmissions, createEnquiry);
enquiry_router.get("/", auth, authorize("owner", "admin"), limitEnquiryManagement, requirePagination, getOwnerEnquiries);
enquiry_router.get("/all", auth, authorize("admin"), limitEnquiryManagement, requirePagination, getAllEnquiries);
enquiry_router.patch("/:id/status", auth, authorize("owner", "admin"), limitEnquiryManagement, updateEnquiryStatus);

module.exports = enquiry_router;
