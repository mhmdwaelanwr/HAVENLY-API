const cloudinary = require("../../config/cloudinary.js");
const uploadImage = (buffer, folder) => {
  return new Promise((res, rej) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${folder}`,
        resource_type: "image",
      },
      (err, data) => {
        if (err) return rej(err);
        res({
          image_url: data.secure_url,
          image_id: data.public_id,
        });
      },
    );

    stream.end(buffer);
  });
};

module.exports = uploadImage;
