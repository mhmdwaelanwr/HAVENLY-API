const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const { parsePropertyId, requirePublished } = require("../../middlewares/savedProperty.middleware");
const controller = require("../../controllers/recent/recent.controller");

const router = express.Router();
router.use(auth);

router.get("/", controller.getRecent);
router.post("/", parsePropertyId, requirePublished, controller.recordView);
router.delete("/", controller.clearRecent);
router.delete("/:propertyId", parsePropertyId, controller.removeRecent);

module.exports = router;
