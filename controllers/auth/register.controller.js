const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

const register = async (req, res) => {
  const { full_name, email, password, phone, role } = req.body || {};

  if ([full_name, email, password, phone].some(value => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    full_name: full_name.trim(),
    email: email.trim().toLowerCase(),
    password: hashed,
    phone: phone.trim(),
    role: role === "owner" ? "owner" : "member",
  });

  res.status(201).json({ token: signToken(user), user });
};

module.exports = register;
