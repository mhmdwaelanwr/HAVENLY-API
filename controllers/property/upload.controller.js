const mongoose = require("mongoose");
const cloudinary = require("../../config/cloudinary");
const Property = require("../../models/property/property.model");

// Helper to upload one image buffer to Cloudinary
const uploadFileToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "havenly/properties" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );

    stream.end(fileBuffer);
  });
};

// Upload images to Cloudinary without linking to a property
const uploadImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    const error = new Error("Please upload at least one image");
    error.status = 400;
    return next(error);
  }

  const images = [];
  for (const file of req.files) {
    const imageUrl = await uploadFileToCloudinary(file.buffer);
    images.push(imageUrl);
  }

  res.status(200).json({
    message: "Images uploaded successfully",
    data: {
      images,
      image: images[0],
    },
  });
};

// Upload images to Cloudinary and save their URLs to a property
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

  // Check ownership when authentication middleware sets req.user
  if (req.user) {
    const userId = req.user.id || (req.user._id && req.user._id.toString());
    const isOwner = property.owner && property.owner.toString() === userId;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("You are not authorized to update this property");
      error.status = 403;
      return next(error);
    }
  }

  // Upload all new images before modifying the property document
  const uploadedUrls = [];
  for (const file of req.files) {
    const imageUrl = await uploadFileToCloudinary(file.buffer);
    uploadedUrls.push(imageUrl);
  }

  // Keep existing images and add the new ones
  property.images = [...property.images, ...uploadedUrls];

  if (!property.image && uploadedUrls.length > 0) {
    property.image = uploadedUrls[0];
  }

  await property.save();

  res.status(200).json({
    message: "Property images updated successfully",
    data: {
      ...property.toObject(),
      id: property._id.toString(),
    },
  });
};

module.exports = { uploadImages, updatePropertyImages };