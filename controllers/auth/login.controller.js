const bcrypt = require("bcryptjs");
const User = require("../../models/user/user.model");
const { signToken } = require("../../utils/token");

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

module.exports = login;
