const updateMe = async (req, res) => {
  const { full_name, phone } = req.body || {};

  if (full_name) req.user.full_name = full_name;
  if (phone) req.user.phone = phone;

  await req.user.save();
  res.json(req.user);
};

module.exports = updateMe;
