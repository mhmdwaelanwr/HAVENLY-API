const uploadImage = require("../../services/cloudinary/upload_image.service");
const Property = require("../../models/property/property.model");
const { currentPropertyFilter } = require("../../middlewares/propertyOwnership.middleware");

const deleteImage = require("../../services/cloudinary/delete_image.service");
const { uploadBatch, cleanupImages } = require("../../services/cloudinary/upload_batch.service");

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

const updatePropertyImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    const error = new Error("Please upload at least one image");
    error.status = 400;
    return next(error);
  }

  const current = req.ownedProperty;
  const assets = await uploadBatch(req.files, uploadImage, deleteImage);
  const uploadedUrls = assets.map(asset => asset.image_url);
  const changes = {
    $set: {
      image: current.image || uploadedUrls[0],
      images: [...(current.images ?? []), ...uploadedUrls],
      imageAssets: [...(current.imageAssets ?? []), ...assets],
    },
    $inc: { __v: 1 },
  };
  let property;
  try {
    property = await Property.findOneAndUpdate(
      currentPropertyFilter(current), changes, { returnDocument: "after", runValidators: true },
    );
  } catch (error) {
    await cleanupImages(assets, deleteImage);
    throw error;
  }
  if (!property) {
    await cleanupImages(assets, deleteImage);
    return res.status(409).json({ message: "This listing changed. Reload it before uploading again." });
  }

  res.status(200).json({
    message: "Property images updated successfully",
    data: property,
  });
};

module.exports = { uploadImages, updatePropertyImages };
