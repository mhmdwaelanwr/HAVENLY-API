const Compare = require("../../models/compare/compare.model");
const { listProperties, removeProperty, clearList } = require("../savedLists");

const COMPARE_LIMIT = 3;

async function addToCompare(req, res) {
  const id = req.propertyId;
  // Decide and append within one database update, even for simultaneous requests.
  const current = { $ifNull: ["$properties", []] };
  const properties = {
    $cond: [
      { $or: [{ $in: [id, current] }, { $gte: [{ $size: current }, COMPARE_LIMIT] }] },
      current,
      { $concatArrays: [current, [id]] },
    ],
  };
  const list = await Compare.findOneAndUpdate({ _id: req.user._id },
    [{ $set: { properties } }], { upsert: true, updatePipeline: true, returnDocument: "after" });
  if (!list.properties.some(property => property.equals(id))) {
    return res.status(409).json({ message: "You can compare up to 3 properties" });
  }
  res.sendStatus(204);
}

module.exports = {
  getCompare: listProperties(Compare),
  addToCompare,
  removeFromCompare: removeProperty(Compare),
  clearCompare: clearList(Compare),
};
