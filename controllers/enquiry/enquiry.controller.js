const mongoose = require("mongoose");
const Enquiry = require("../../models/enquiry/enquiry.model");
const Property = require("../../models/property/property.model");

const createEnquiry = async (req, res) => {
  const { propertyId, fullName, email, phone, message } = req.body || {};

  if (!propertyId || !fullName || !email || !phone || !message) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (!mongoose.isValidObjectId(propertyId)) {
    return res.status(400).json({ message: "Invalid property id" });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "Property not found" });
  }

  const enquiry = await Enquiry.create({
    property: propertyId,
    fullName,
    email,
    phone,
    message,
  });

  res.status(201).json({ data: enquiry });
};

const getOwnerEnquiries = async (req, res) => {
  const properties = await Property.find({ owner: req.user._id }).select("_id");
  const ids = properties.map((p) => p._id);

  const enquiries = await Enquiry.find({ property: { $in: ids } })
    .populate("property", "title")
    .sort({ createdAt: -1 });

  res.json({ data: enquiries });
};

const getAllEnquiries = async (req, res) => {
  const enquiries = await Enquiry.find()
    .populate("property", "title")
    .sort({ createdAt: -1 });

  res.json({ data: enquiries });
};

const updateEnquiryStatus = async (req, res) => {
  const { status } = req.body || {};

  if (!["pending", "contacted", "closed"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid enquiry id" });
  }

  const enquiry = await Enquiry.findById(req.params.id).populate("property");
  if (!enquiry) {
    return res.status(404).json({ message: "Enquiry not found" });
  }

  const isAdmin = req.user.role === "admin";
  const isOwner = enquiry.property.owner.toString() === req.user.id;
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ message: "Not allowed" });
  }

  enquiry.status = status;
  await enquiry.save();

  res.json({ data: enquiry });
};

module.exports = {
  createEnquiry,
  getOwnerEnquiries,
  getAllEnquiries,
  updateEnquiryStatus,
};
