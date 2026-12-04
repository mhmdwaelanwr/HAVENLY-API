const mongoose = require("mongoose");
const Property = require("../../models/property/property.model");

// Get all published properties
const getProperties = async (req, res) => {
  try {
    const {
      purpose,
      type,
      location,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      sortBy,
      featured,
    } = req.query;

    // Only show published properties
    const filter = {
      status: "Published",
    };

    // Filters
    if (purpose) filter.purpose = purpose;
    if (type) filter.type = type;

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (bedrooms) filter.bedrooms = Number(bedrooms);
    if (bathrooms) filter.bathrooms = Number(bathrooms);

    if (featured === "true") {
      filter.featured = true;
    }

    // Sorting
    let sort = { createdAt: -1 };

    if (sortBy === "low") sort = { price: 1 };
    if (sortBy === "high") sort = { price: -1 };

    const properties = await Property.find(filter).sort(sort);

    const data = properties.map((property) => ({
      ...property.toObject(),
      id: property._id.toString(),
    }));

    res.status(200).json({ data });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch properties",
      error: error.message,
    });
  }
};

// Get one published property by ID
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    const property = await Property.findOne({
      _id: id,
      status: "Published",
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    res.status(200).json({
      data: {
        ...property.toObject(),
        id: property._id.toString(),
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch property",
      error: error.message,
    });
  }
};

module.exports = {
  getProperties,
  getPropertyById,
};