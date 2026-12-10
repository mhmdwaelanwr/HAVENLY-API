const Property = require("../../models/property/property.model");
const { currentPropertyFilter } = require("../../middlewares/propertyOwnership.middleware");
const uploadImage = require("../../services/cloudinary/upload_image.service");
const deleteImage = require("../../services/cloudinary/delete_image.service");
const { uploadBatch, cleanupImages } = require("../../services/cloudinary/upload_batch.service");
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

function propertyFields(req) {
  let body = req.body;
  if (req.is("multipart/form-data")) {
    try {
      body = JSON.parse(body?.property);
    } catch {
      throw Object.assign(new Error("Invalid listing data"), { status: 400 });
    }
  }
  if (body != null && (typeof body !== "object" || Array.isArray(body))) {
    throw Object.assign(new Error("Invalid listing data"), { status: 400 });
  }
  return Object.fromEntries(
    editableFields.filter(field => Object.hasOwn(body || {}, field)).map(field => [field, body[field]]),
  );
}

async function createProperty(req, res) {
  const property = new Property({ ...propertyFields(req), owner: req.user._id });
  await property.validate();
  const assets = await uploadBatch(req.files ?? [], uploadImage, deleteImage);
  if (assets.length) {
    property.image = assets[0].image_url;
    property.images = [property.image, ...(property.images ?? []).filter(image => image !== property.image)];
    property.imageAssets = assets;
  }
  try {
    await property.save();
  } catch (error) {
    await cleanupImages(assets, deleteImage);
    throw error;
  }
  res.status(201).json({ data: property });
}

async function updateProperty(req, res) {
  const fields = propertyFields(req);
  const current = req.ownedProperty;
  if (!Object.keys(fields).length && !req.files?.length) {
    return res.status(400).json({ message: "Provide at least one property field to update" });
  }

  const assets = await uploadBatch(req.files ?? [], uploadImage, deleteImage);
  const changes = { $set: fields, $inc: { __v: 1 } };
  if (assets.length) {
    fields.image = assets[0].image_url;
    fields.images = [fields.image, ...(current.images ?? []).filter(image => image !== current.image && image !== fields.image)];
    fields.imageAssets = [...(current.imageAssets ?? []), ...assets];
  }
  let property;
  try {
    property = await Property.findOneAndUpdate(
      currentPropertyFilter(current), changes, { returnDocument: "after", runValidators: true },
    );
  } catch (error) {
    await cleanupImages(assets, deleteImage);
    throw error;
  }
  if (!property) {
    await cleanupImages(assets, deleteImage);
    return res.status(409).json({ message: "This listing changed. Reload it before saving again." });
  }
  res.json({ data: property });
}

async function deleteProperty(req, res) {
  const filter = { _id: req.params.id, owner: req.user._id };
  const property = await Property.findOneAndUpdate(
    filter, { $set: { deletionPending: true, status: "Draft" } }, { returnDocument: "after" },
  );
  if (!property) return res.status(404).json({ message: "Property not found" });
  const cleaned = await cleanupImages((property.imageAssets ?? []).filter(asset => asset?.image_id), deleteImage);
  if (!cleaned) {
    return res.status(502).json({ message: "Image cleanup could not finish. Retry deleting this listing." });
  }
  await Property.deleteOne({ ...filter, deletionPending: true });
  res.sendStatus(204);
}

module.exports = {
  getProperties, getMyListings,
  getManagedListings, getManagedListing, createProperty, updateProperty, deleteProperty,
};
