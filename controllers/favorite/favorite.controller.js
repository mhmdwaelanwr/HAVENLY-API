const Favorite = require("../../models/favorite/favorite.model");
const { listProperties, removeProperty } = require("../savedLists");

async function addFavorite(req, res) {
  await Favorite.updateOne({ _id: req.user._id }, {
    $addToSet: { properties: req.propertyId },
  }, { upsert: true });
  res.sendStatus(204);
}

module.exports = {
  getMyFavorites: listProperties(Favorite),
  addFavorite,
  removeFavorite: removeProperty(Favorite),
};
