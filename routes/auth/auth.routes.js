const express = require("express");
const notImplemented = require("../../utils/notImplemented");

const auth_router = express.Router();

auth_router.post("/auth/register", notImplemented);
auth_router.post("/auth/login", notImplemented);
auth_router.get("/users/me", notImplemented);
auth_router.patch("/users/me", notImplemented);

module.exports = auth_router;
