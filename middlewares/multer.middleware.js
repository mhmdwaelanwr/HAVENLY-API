const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, 
  },
});

function parsePropertyImages(maxCount) {
  const parse = upload.array("images", maxCount);
  return (req, res, next) => parse(req, res, error => {
    if (error) error.status = 400;
    next(error);
  });
}

module.exports = upload;
module.exports.parsePropertyImages = parsePropertyImages;
