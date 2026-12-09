const Property = require("../models/property/property.model");

function listProperties(Model) {
  return async (req, res) => {
    const list = await Model.findById(req.user._id).lean();
    const ids = list?.properties || [];
    if (!ids.length) return res.json({ data: [] });

    const properties = await Property.find({ _id: { $in: ids }, status: "Published" })
      .select("-__v").lean();
    const byId = new Map(properties.map(property => [String(property._id), {
      ...property, id: String(property._id),
    }]));
    res.json({ data: ids.map(id => byId.get(String(id))).filter(Boolean) });
  };
}

function removeProperty(Model) {
  return async (req, res) => {
    await Model.updateOne({ _id: req.user._id }, { $pull: { properties: req.propertyId } });
    res.sendStatus(204);
  };
}

function clearList(Model) {
  return async (req, res) => {
    await Model.deleteOne({ _id: req.user._id });
    res.sendStatus(204);
  };
}

module.exports = { listProperties, removeProperty, clearList };
