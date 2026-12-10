const User = require("../models/user/user.model");
const { verifyToken } = require("../utils/token");

const auth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token, ...extra] = header.split(" ");

  if (scheme.toLowerCase() !== "bearer" || !token || extra.length) {
    return res.status(401).json({ message: "Authentication required" });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!payload || typeof payload.id !== "string" || !/^[a-f0-9]{24}$/i.test(payload.id)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  const user = await User.findById(payload.id);
  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }
  if (user.status === "suspended") {
    return res.status(403).json({ message: "This account is suspended" });
  }

  req.user = user;
  next();
};

module.exports = auth;
