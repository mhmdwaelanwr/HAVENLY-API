const { isObjectIdOrHexString } = require("mongoose");
const User = require("../../models/user/user.model");
const Property = require("../../models/property/property.model");
const { Enquiry } = require("../../models/enquiry/enquiry.model");
const { findPage, newestFirst } = require("../../utils/pagination");

async function countByStatus(Model) {
  const rows = await Model.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  return {
    total: rows.reduce((sum, row) => sum + row.count, 0),
    byStatus: new Map(rows.map(row => [row._id, row.count])),
  };
}

async function getDashboardStatistics(req, res) {
  const [users, listings, enquiries] = await Promise.all([User, Property, Enquiry].map(countByStatus));
  const group = label => [
    { $group: { _id: { $ifNull: [label, "Unknown"] }, count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, label: "$_id", count: 1 } },
  ];
  const [breakdown] = await Property.aggregate([{
    $facet: {
      totals: [{ $group: {
        _id: null,
        totalValue: { $sum: "$price" },
        averagePrice: { $avg: "$price" },
        featured: { $sum: { $cond: ["$featured", 1, 0] } },
      } }],
      byType: group("$type"),
      byCity: group({ $trim: { input: { $arrayElemAt: [{ $split: [{ $ifNull: ["$location", "Unknown"] }, ","] }, 0] } } }),
      byPurpose: group({ $cond: [{ $eq: ["$purpose", "rent"] }, "For rent", "For sale"] }),
      latest: [
        { $sort: newestFirst }, { $limit: 5 },
        { $project: { _id: 0, id: { $toString: "$_id" }, title: 1, location: 1, type: 1, price: 1, image: 1, status: 1, owner: 1, deletionPending: 1 } },
      ],
    },
  }]);
  const { totals, ...listingBreakdown } = breakdown;
  const { featured = 0, totalValue = 0, averagePrice = 0 } = totals[0] ?? {};
  const suspendedUsers = users.byStatus.get("suspended") ?? 0;
  res.json({
    data: {
      users: users.total, suspendedUsers, activeUsers: users.total - suspendedUsers,
      listings: listings.total,
      publishedListings: listings.byStatus.get("Published") ?? 0,
      draftListings: listings.byStatus.get("Draft") ?? 0,
      enquiries: enquiries.total, pendingEnquiries: enquiries.byStatus.get("pending") ?? 0,
      featured, totalValue, averagePrice: Math.round(averagePrice), ...listingBreakdown,
    },
  });
}

async function getAllUsers(req, res) {
  res.json(await findPage(User, {}, req.pagination));
}

function requireUserId(req, res, next) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }
  next();
}

async function getSingleUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ data: user });
}

async function updateUserStatus(req, res) {
  const { status } = req.body || {};
  if (!["active", "suspended"].includes(status)) {
    return res.status(400).json({ message: "Invalid user status" });
  }
  if (status === "suspended" && req.user._id.equals(req.params.id)) {
    return res.status(400).json({ message: "You cannot suspend your own account" });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id, { $set: { status } }, { returnDocument: "after", runValidators: true },
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ data: user });
}

module.exports = { getDashboardStatistics, getAllUsers, requireUserId, getSingleUser, updateUserStatus };
