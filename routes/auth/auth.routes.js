const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const register = require("../../controllers/auth/register.controller");
const login = require("../../controllers/auth/login.controller");
const getMe = require("../../controllers/user/get_profile.controller");
const updateMe = require("../../controllers/user/update_profile.controller");

const auth_router = express.Router();

auth_router.post("/auth/register", register);
auth_router.post("/auth/login", login);
auth_router.get("/users/me", auth, getMe);
auth_router.patch("/users/me", auth, updateMe);

module.exports = auth_router;
