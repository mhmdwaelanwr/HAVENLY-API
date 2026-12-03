const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const favorite_router = express.Router();

favorite_router.get("/", notImplemented);
favorite_router.post("/", notImplemented);
favorite_router.delete("/:propertyId", notImplemented);

module.exports = favorite_router;
