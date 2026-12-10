const { isObjectIdOrHexString } = require("mongoose");
const Property = require("../../models/property/property.model");
const { findPage, newestFirst } = require("../../utils/pagination");

const editableFields = [
  "title", "location", "purpose", "type", "price", "bedrooms", "bathrooms",
  "area", "image", "images", "description", "amenities", "agent", "featured", "status",
];
const numberFilters = [
  ["minPrice", "price", "$gte"],
  ["maxPrice", "price", "$lte"],
  ["bedrooms", "bedrooms", "$gte"],
  ["bathrooms", "bathrooms", "$gte"],
];
const listFilters = [
  "type", "purpose", "location", "featured", "sortBy",
  ...numberFilters.map(([key]) => key),
];
const sorts = new Map([
  ["default", newestFirst],
  ["low", { price: 1, _id: 1 }],
  ["high", { price: -1, _id: -1 }],
]);

function parseFilters(query) {
  if (listFilters.some(key => query[key] !== undefined && typeof query[key] !== "string")) return null;
  const { purpose, type, location, featured, sortBy = "default" } = query;
  const sort = sorts.get(sortBy);
  if (!sort || (purpose && !["buy", "rent"].includes(purpose))) return null;
  if (featured !== undefined && !["true", "false"].includes(featured)) return null;
  if (location?.length > 200 || type?.length > 100) return null;

  const filter = { status: "Published" };
  if (purpose) filter.purpose = purpose;
  if (type) filter.type = type;
  if (featured !== undefined) filter.featured = featured === "true";
  if (location?.trim()) {
    const literal = location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.location = { $regex: literal, $options: "i" };
  }
  for (const [key, field, operator] of numberFilters) {
    if (query[key] === undefined || query[key] === "") continue;
    const value = Number(query[key]);
    if (!query[key].trim() || !Number.isFinite(value) || value < 0) return null;
    filter[field] ??= {};
    filter[field][operator] = value;
  }
  if (filter.price?.$gte > filter.price?.$lte) return null;
  return { filter, sort };
}

async function getProperties(req, res) {
  const filters = parseFilters(req.query);
  if (!filters) return res.status(400).json({ message: "Invalid property filters" });
  res.json(await findPage(Property, filters.filter, req.pagination, filters.sort));
}

function requirePropertyId(req, res, next) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid property ID" });
  }
  next();
}

async function getMyListings(req, res) {
  const filter = { owner: req.user._id };
  const [listings, counts] = await Promise.all([
    findPage(Property, filter, req.pagination),
    Property.aggregate([{ $match: filter }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  const byStatus = new Map(counts.map(row => [row._id, row.count]));
  res.json({
    ...listings,
    summary: { published: byStatus.get("Published") ?? 0, drafts: byStatus.get("Draft") ?? 0 },
  });
}

async function getManagedListings(req, res) {
  if (req.user.role !== "admin") return getMyListings(req, res);
  res.json(await findPage(Property, {}, req.pagination));
}

async function getManagedListing(req, res) {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const property = await Property.findOne(filter);
  if (!property) return res.status(404).json({ message: "Property not found" });
  res.json({ data: property });
}

function propertyFields(body) {
  return Object.fromEntries(
    editableFields.filter(field => Object.hasOwn(body || {}, field)).map(field => [field, body[field]]),
  );
}

async function createProperty(req, res) {
  const property = await Property.create({ ...propertyFields(req.body), owner: req.user._id });
  res.status(201).json({ data: property });
}

async function updateProperty(req, res) {
  const fields = propertyFields(req.body);
  if (!Object.keys(fields).length) {
    return res.status(400).json({ message: "Provide at least one property field to update" });
  }
  const property = await Property.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: fields },
    { returnDocument: "after", runValidators: true },
  );
  if (!property) return res.status(404).json({ message: "Property not found" });
  res.json({ data: property });
}

async function deleteProperty(req, res) {
  const property = await Property.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!property) return res.status(404).json({ message: "Property not found" });
  res.sendStatus(204);
}

module.exports = {
  getProperties, getMyListings, requirePropertyId,
  getManagedListings, getManagedListing, createProperty, updateProperty, deleteProperty,
};
