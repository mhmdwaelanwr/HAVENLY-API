const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const { parsePropertyId, requirePublished } = require("../../middlewares/savedProperty.middleware");
const controller = require("../../controllers/favorite/favorite.controller");
const createFavoriteRateLimit = require("../../middlewares/rateLimit.middleware");

const router = express.Router();
router.use(auth, createFavoriteRateLimit());

router.get("/", controller.getMyFavorites);
router.post("/", parsePropertyId, requirePublished, controller.addFavorite);
router.delete("/:propertyId", parsePropertyId, controller.removeFavorite);

module.exports = router;
