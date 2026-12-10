const cloudinary = require("../../config/cloudinary");

const deleteImage = async (publicId) => {
  if (!publicId) {
    throw new Error("public_id is required to delete an image");
  }

  const result = await cloudinary.uploader.destroy(publicId, { invalidate: true });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(`Failed to delete image: ${result.result}`);
  }

  return result;
};

module.exports = deleteImage;
