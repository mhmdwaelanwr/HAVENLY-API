const updateMe = async (req, res) => {
  const { full_name, phone } = req.body || {};

  if ([full_name, phone].some(value => value !== undefined && (typeof value !== "string" || !value.trim()))) {
    return res.status(400).json({ message: "Name and phone must be non-empty strings" });
  }

  if (full_name !== undefined) req.user.full_name = full_name.trim();
  if (phone !== undefined) req.user.phone = phone.trim();

  await req.user.save();
  res.json(req.user);
};

module.exports = updateMe;
