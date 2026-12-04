const express = require("express");
const auth = require("../../middlewares/auth.middleware");
const {
  register,
  login,
  getMe,
  updateMe,
} = require("../../controllers/user/user.controller");

const auth_router = express.Router();

auth_router.post("/auth/register", register);
auth_router.post("/auth/login", login);
auth_router.get("/users/me", auth, getMe);
auth_router.patch("/users/me", auth, updateMe);

module.exports = auth_router;
