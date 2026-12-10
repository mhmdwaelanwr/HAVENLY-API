const { isObjectIdOrHexString } = require("mongoose");
const Property = require("../models/property/property.model");

function requirePropertyId(req, res, next) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid property ID" });
  }
  next();
}

async function requireOwnedProperty(req, res, next) {
  const property = await Property.findOne({
    _id: req.params.id, owner: req.user._id, deletionPending: { $ne: true },
  });
  if (!property) return res.status(404).json({ message: "Property not found" });
  req.ownedProperty = property;
  next();
}

function currentPropertyFilter(property) {
  return {
    _id: property._id, owner: property.owner, deletionPending: { $ne: true },
    __v: property.__v ?? { $exists: false },
  };
}

module.exports = { requirePropertyId, requireOwnedProperty, currentPropertyFilter };
