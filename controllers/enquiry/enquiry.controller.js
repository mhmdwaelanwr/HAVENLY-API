const { isObjectIdOrHexString } = require("mongoose");
const Property = require("../../models/property/property.model");
const { Enquiry, statuses } = require("../../models/enquiry/enquiry.model");
const { findPage } = require("../../utils/pagination");

async function createEnquiry(req, res) {
  const { propertyId, fullName, email, phone, message } = req.body || {};
  if (!isObjectIdOrHexString(propertyId)) {
    return res.status(400).json({ message: "A valid propertyId is required" });
  }
  if ([fullName, email, phone, message].some(value => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ message: "Name, email, phone and message are required" });
  }
  const property = await Property.findOne({ _id: propertyId, status: "Published" }).select("owner title");
  if (!property) return res.status(404).json({ message: "Property not found" });

  const enquiry = await Enquiry.create({
    property: property._id,
    propertyTitle: property.title,
    owner: property.owner,
    fullName, email, phone, message,
  });
  res.status(201).json({ data: { id: enquiry.id, status: enquiry.status } });
}

async function getOwnerEnquiries(req, res) {
  res.json(await findPage(Enquiry, { owner: req.user._id }, req.pagination));
}

async function getAllEnquiries(req, res) {
  res.json(await findPage(Enquiry, {}, req.pagination));
}

async function updateEnquiryStatus(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid enquiry ID" });
  }
  const { status } = req.body || {};
  if (!statuses.includes(status)) return res.status(400).json({ message: "Invalid enquiry status" });

  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const enquiry = await Enquiry.findOneAndUpdate(
    filter, { $set: { status } }, { returnDocument: "after", runValidators: true },
  );
  if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });
  res.json({ data: enquiry });
}

module.exports = { createEnquiry, getOwnerEnquiries, getAllEnquiries, updateEnquiryStatus };
