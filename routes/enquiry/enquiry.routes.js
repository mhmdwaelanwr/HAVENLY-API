const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const enquiry_router = express.Router();

enquiry_router.post("/", notImplemented);

module.exports = enquiry_router;
