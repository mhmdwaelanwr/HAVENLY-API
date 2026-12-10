const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim()) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ token: signToken(user), user });
};

module.exports = login;
