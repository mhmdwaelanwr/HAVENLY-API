const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const recent_router = express.Router();

recent_router.get("/", notImplemented);
recent_router.post("/", notImplemented);
recent_router.delete("/", notImplemented);
recent_router.delete("/:propertyId", notImplemented);

module.exports = recent_router;
