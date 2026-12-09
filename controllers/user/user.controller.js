const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

const register = async (req, res) => {
  const { full_name, email, password, phone, role } = req.body || {};

  if (!full_name || !email || !password || !phone) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    full_name,
    email,
    password: hashed,
    phone,
    role: role === "owner" ? "owner" : "member",
  });

  res.status(201).json({ token: signToken(user), user });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase(),
  }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ token: signToken(user), user });
};

const getMe = async (req, res) => {
  res.json(req.user);
};

const updateMe = async (req, res) => {
  const { full_name, phone } = req.body || {};

  if (full_name) req.user.full_name = full_name;
  if (phone) req.user.phone = phone;

  await req.user.save();
  res.json(req.user);
};

module.exports = { register, login, getMe, updateMe };
