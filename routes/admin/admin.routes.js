const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const admin_router = express.Router();

admin_router.get("/properties", notImplemented);
admin_router.get("/properties/:id", notImplemented);
admin_router.post("/properties", notImplemented);
admin_router.patch("/properties/:id", notImplemented);
admin_router.delete("/properties/:id", notImplemented);

module.exports = admin_router;
