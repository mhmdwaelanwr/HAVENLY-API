const mongoose = require("mongoose");
const uploadImage = require("../../services/cloudinary/upload_image.service");
const Property = require("../../models/property/property.model");

const uploadFileToCloudinary = async (fileBuffer) => {
  const image = await uploadImage(fileBuffer, "havenly/properties");
  return image.image_url;
};

// Upload images to Cloudinary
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

  const uploadedUrls = [];
  for (const file of req.files) {
    const imageUrl = await uploadFileToCloudinary(file.buffer);
    uploadedUrls.push(imageUrl);
  }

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