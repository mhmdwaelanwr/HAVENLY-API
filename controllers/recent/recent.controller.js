const Recent = require("../../models/recent/recent.model");
const { listProperties, removeProperty, clearList } = require("../savedLists");

const RECENT_LIMIT = 10;

async function recordView(req, res) {
  const id = req.propertyId;
  const otherViews = {
    $filter: { input: { $ifNull: ["$properties", []] }, as: "property", cond: { $ne: ["$$property", id] } },
  };
  // Revisit moves an existing listing to the front. Keep only the latest ten.
  const properties = { $slice: [{ $concatArrays: [[id], otherViews] }, RECENT_LIMIT] };
  await Recent.updateOne({ _id: req.user._id }, [{ $set: { properties } }],
    { upsert: true, updatePipeline: true });
  res.sendStatus(204);
}

module.exports = {
  getRecent: listProperties(Recent),
  recordView,
  removeRecent: removeProperty(Recent),
  clearRecent: clearList(Recent),
};
