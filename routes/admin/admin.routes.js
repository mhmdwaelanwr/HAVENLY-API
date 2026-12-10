const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/authorize.middleware");
const { parsePropertyImages } = require("../../middlewares/multer.middleware");
const { requirePropertyId, requireOwnedProperty } = require("../../middlewares/propertyOwnership.middleware");
const { requirePagination } = require("../../utils/pagination");
const {
  getDashboardStatistics, getAllUsers, requireUserId, getSingleUser, updateUserStatus,
} = require("../../controllers/admin/admin.controller");
const {
  getManagedListings, getManagedListing, createProperty, updateProperty, deleteProperty,
} = require("../../controllers/property/property.controller");

const admin_router = express.Router();

const adminOnly = authorize("admin");
const listingManager = authorize("owner", "admin");
const parseListingImage = parsePropertyImages(1);
admin_router.use(auth);
admin_router.get("/dashboard", adminOnly, getDashboardStatistics);
admin_router.get("/users", adminOnly, requirePagination, getAllUsers);
admin_router.get("/users/:id", adminOnly, requireUserId, getSingleUser);
admin_router.patch("/users/:id/status", adminOnly, requireUserId, updateUserStatus);

admin_router.get("/properties", listingManager, requirePagination, getManagedListings);
admin_router.post("/properties", listingManager, parseListingImage, createProperty);
admin_router.get("/properties/:id", listingManager, requirePropertyId, getManagedListing);
admin_router.patch(
  "/properties/:id", listingManager, requirePropertyId, requireOwnedProperty, parseListingImage, updateProperty,
);
admin_router.delete("/properties/:id", listingManager, requirePropertyId, deleteProperty);

module.exports = admin_router;
