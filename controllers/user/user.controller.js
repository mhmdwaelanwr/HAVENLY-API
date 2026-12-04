const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{10,15}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const register = async (req, res) => {
  const { full_name, email, password, phone, role } = req.body || {};

  if (typeof full_name !== "string" || full_name.trim().length < 3) {
    return res
      .status(400)
      .json({ message: "Full name must be at least 3 characters" });
  }
  if (typeof email !== "string" || !emailRegex.test(email.trim())) {
    return res.status(400).json({ message: "Invalid email" });
  }
  if (typeof phone !== "string" || !phoneRegex.test(phone)) {
    return res.status(400).json({ message: "Phone must be 10 to 15 digits" });
  }
  if (typeof password !== "string" || !passwordRegex.test(password)) {
    return res
      .status(400)
      .json({
        message:
          "Password must be at least 8 characters with letters and numbers",
      });
  }
  if (role !== "member" && role !== "owner") {
    return res.status(400).json({ message: "Role must be member or owner" });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    full_name: full_name.trim(),
    email,
    password: hashed,
    phone,
    role,
  });

  res.status(201).json({ token: signToken(user), user });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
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

  if (full_name !== undefined) {
    if (typeof full_name !== "string" || full_name.trim().length < 3) {
      return res
        .status(400)
        .json({ message: "Full name must be at least 3 characters" });
    }
    req.user.full_name = full_name.trim();
  }
  if (phone !== undefined) {
    if (typeof phone !== "string" || !phoneRegex.test(phone)) {
      return res.status(400).json({ message: "Phone must be 10 to 15 digits" });
    }
    req.user.phone = phone;
  }

  await req.user.save();
  res.json(req.user);
};

module.exports = { register, login, getMe, updateMe };
