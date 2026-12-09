const windows = new Map();

const enquiryRateLimit = ({ limit = 10, windowMs = 60_000 } = {}) => {
  return (req, res, next) => {
    const time = Date.now();
    const key = req.ip;

    let entry = windows.get(key);
    if (!entry || entry.end <= time) {
      entry = { count: 0, end: time + windowMs };
      windows.set(key, entry);
    }

    if (entry.count >= limit) {
      res.set("Retry-After", String(Math.ceil((entry.end - time) / 1000)));
      return res.status(429).json({ message: "Too many enquiry requests" });
    }

    entry.count++;
    next();
  };
};

module.exports = enquiryRateLimit;
