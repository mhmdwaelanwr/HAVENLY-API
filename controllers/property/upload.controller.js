const cloudinary = require("../../config/cloudinary");

const uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Please upload at least one image",
      });
    }

    const uploadedImages = await Promise.all(
      req.files.map((file) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "havenly/properties",
              resource_type: "image",
            },
            (error, result) => {
              if (error) return reject(error);
              resolve(result.secure_url);
            }
          );

          stream.end(file.buffer);
        });
      })
    );

    res.status(200).json({
      message: "Images uploaded successfully",
      data: {
        images: uploadedImages,
        image: uploadedImages[0],
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to upload images",
      error: error.message,
    });
  }
};

module.exports = { uploadImages };