const notImplemented = (req, res) => {
  res.status(501).json({ message: "Feature not implemented" });
};

module.exports = notImplemented;
