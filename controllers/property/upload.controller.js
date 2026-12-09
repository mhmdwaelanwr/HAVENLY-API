const mongoose = require("mongoose");
const uploadImage = require("../../services/cloudinary/upload_image.service");
const Property = require("../../models/property/property.model");

const deleteImage = require("../../services/cloudinary/delete_image.service");
const { uploadBatch, cleanupImages } = require("../../services/cloudinary/upload_batch.service");

// Upload images to Cloudinary
const uploadImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    const error = new Error("Please upload at least one image");
    error.status = 400;
    return next(error);
  }

  const assets = await uploadBatch(req.files, uploadImage, deleteImage);
  const images = assets.map(asset => asset.image_url);

  res.status(200).json({
    message: "Images uploaded successfully",
    data: {
      images,
      assets,
      image: images[0],
    },
  });
};

// Upload images to Cloudinary
const updatePropertyImages = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid property ID");
    error.status = 400;
    return next(error);
  }

  if (!req.files || req.files.length === 0) {
    const error = new Error("Please upload at least one image");
    error.status = 400;
    return next(error);
  }

  const property = await Property.findById(id).select("-__v");

  if (!property) {
    const error = new Error("Property not found");
    error.status = 404;
    return next(error);
  }

  if (!req.user) return res.status(401).json({ message: "Authentication required" });
  {
    const userId = req.user.id || (req.user._id && req.user._id.toString());
    const isOwner = property.owner && property.owner.toString() === String(userId);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("You are not authorized to update this property");
      error.status = 403;
      return next(error);
    }
  }

  const assets = await uploadBatch(req.files, uploadImage, deleteImage);
  const uploadedUrls = assets.map(asset => asset.image_url);
  try {
    property.images = [...property.images, ...uploadedUrls];
    property.imageAssets = [...(property.imageAssets || []), ...assets];
    if (!property.image) property.image = uploadedUrls[0];
    await property.save();
  } catch (error) {
    await cleanupImages(assets, deleteImage);
    throw error;
  }

  res.status(200).json({
    message: "Property images updated successfully",
    data: {
      ...property.toObject(),
      id: property._id.toString(),
    },
  });
};

module.exports = { uploadImages, updatePropertyImages };