const cleanupImages = async (images, remove) => {
  const results = await Promise.allSettled(images.map(image => Promise.resolve().then(() => remove(image.image_id))));
  if (results.some(result => result.status === "rejected")) console.error("Cloudinary cleanup failed");
};
const uploadBatch = async (files, upload, remove) => {
  const images = [];
  try {
    for (const file of files) images.push(await upload(file.buffer, "havenly/properties"));
    return images;
  } catch (error) {
    await cleanupImages(images, remove);
    throw error;
  }
};
module.exports = { uploadBatch, cleanupImages };
