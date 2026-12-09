const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const { parsePropertyId, requirePublished } = require("../../middlewares/savedProperty.middleware");
const controller = require("../../controllers/compare/compare.controller");

const router = express.Router();
router.use(auth);

router.get("/", controller.getCompare);
router.post("/", parsePropertyId, requirePublished, controller.addToCompare);
router.delete("/", controller.clearCompare);
router.delete("/:propertyId", parsePropertyId, controller.removeFromCompare);

module.exports = router;
