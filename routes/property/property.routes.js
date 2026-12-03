const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const property_router = express.Router();

property_router.get("/", notImplemented);
property_router.get("/:id", notImplemented);

module.exports = property_router;
