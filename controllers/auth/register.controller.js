const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

const register = async (req, res) => {
  const { full_name, email, password, phone, role } = req.body || {};

  if ([full_name, email, password, phone].some(value => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ message: "Invalid email address" });
  }

  if (password.length < 6 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ message: "Password must be at least 6 characters and at most 72 bytes" });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  let user;
  try {
    user = await User.create({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      password: hashed,
      phone: phone.trim(),
      role: role === "owner" ? "owner" : "member",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw err;
  }

  res.status(201).json({ token: signToken(user), user });
};

module.exports = register;
