const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/authorize.middleware");
const createRateLimit = require("../../middlewares/rateLimit.middleware");
const { requirePagination } = require("../../utils/pagination");
const {
  createEnquiry, getOwnerEnquiries, getAllEnquiries, updateEnquiryStatus,
} = require("../../controllers/enquiry/enquiry.controller");

const enquiry_router = express.Router();

const limitEnquirySubmissions = createRateLimit({
  limit: 5,
  keyForRequest: req => req.ip,
  message: "Too many enquiry submissions. Try again shortly.",
});
const limitEnquiryManagement = createRateLimit({ message: "Too many enquiry requests. Try again shortly." });

enquiry_router.post("/", limitEnquirySubmissions, createEnquiry);
enquiry_router.get("/", auth, authorize("owner", "admin"), limitEnquiryManagement, requirePagination, getOwnerEnquiries);
enquiry_router.get("/all", auth, authorize("admin"), limitEnquiryManagement, requirePagination, getAllEnquiries);
enquiry_router.patch("/:id/status", auth, authorize("owner", "admin"), limitEnquiryManagement, updateEnquiryStatus);

module.exports = enquiry_router;
