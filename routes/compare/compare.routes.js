const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const compare_router = express.Router();

compare_router.get("/", notImplemented);
compare_router.post("/", notImplemented);
compare_router.delete("/", notImplemented);
compare_router.delete("/:propertyId", notImplemented);

module.exports = compare_router;
