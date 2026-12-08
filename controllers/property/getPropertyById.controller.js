const mongoose = require("mongoose");
const Property = require("../../models/property/property.model");

// Get one published property by ID
const getPropertyById = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid property ID");
    error.status = 400;
    return next(error);
  }

  const property = await Property.findOne({
    _id: id,
    status: "Published",
  }).select("-__v");

  if (!property) {
    const error = new Error("Property not found");
    error.status = 404;
    return next(error);
  }

  res.status(200).json({
    data: {
      ...property.toObject(),
      id: property._id.toString(),
    },
  });
};

module.exports = { getPropertyById };
