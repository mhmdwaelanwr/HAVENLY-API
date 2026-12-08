const Property = require("../../models/property/property.model");

// Get all published properties with filters, sorting, and pagination
const getProperties = async (req, res, next) => {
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

  // Validate page and limit query parameters
  let page = 1;
  if (req.query.page !== undefined) {
    page = Number(req.query.page);
    if (!Number.isInteger(page) || page < 1) {
      const error = new Error("Page must be a positive integer");
      error.status = 400;
      return next(error);
    }
  }

  let limit = 10;
  if (req.query.limit !== undefined) {
    limit = Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      const error = new Error("Limit must be between 1 and 100");
      error.status = 400;
      return next(error);
    }
  }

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

  // Calculate skip and fetch paginated properties from MongoDB
  const skip = (page - 1) * limit;
  const totalProperties = await Property.countDocuments(filter);
  const totalPages = Math.ceil(totalProperties / limit);

  const properties = await Property.find(filter)
    .select("-__v")
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const data = properties.map((property) => ({
    ...property.toObject(),
    id: property._id.toString(),
  }));

  res.status(200).json({
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalProperties,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
};

module.exports = {
  getProperties,
};