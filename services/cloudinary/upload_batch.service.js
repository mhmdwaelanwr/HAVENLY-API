const cleanupImages = async (images, remove) => {
  const results = await Promise.allSettled(images.map(image => Promise.resolve().then(() => remove(image.image_id))));
  const completed = results.every(result => result.status === "fulfilled");
  if (!completed) console.error("Cloudinary cleanup failed");
  return completed;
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
