const { Types } = require("mongoose");
const Property = require("../models/property/property.model");

function parsePropertyId(req, res, next) {
  const input = req.method === "DELETE" ? req.params.propertyId : req.body?.propertyId;
  if (typeof input !== "string" || !/^[a-f\d]{24}$/i.test(input)) {
    return res.status(400).json({ message: "A valid propertyId is required" });
  }
  req.propertyId = new Types.ObjectId(input);
  next();
}

async function requirePublished(req, res, next) {
  if (!(await Property.exists({ _id: req.propertyId, status: "Published" }))) {
    return res.status(404).json({ message: "Property not found" });
  }
  next();
}

module.exports = { parsePropertyId, requirePublished };
