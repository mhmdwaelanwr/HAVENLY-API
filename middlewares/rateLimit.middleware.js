function createRateLimit({
  limit = 30,
  windowMs = 60_000,
  now = Date.now,
  keyForRequest = req => String(req.user._id),
  message = "Too many favorites requests",
} = {}) {
  const windows = new Map();
  let nextSweep = 0;
  return (req, res, next) => {
    const time = now();
    if (time >= nextSweep) {
      for (const [key, entry] of windows) {
        if (entry.end <= time) windows.delete(key);
      }
      nextSweep = time + windowMs;
    }
    const key = keyForRequest(req);
    let entry = windows.get(key);
    if (!entry || entry.end <= time) {
      entry = { count: 0, end: time + windowMs };
      windows.set(key, entry);
    }
    if (entry.count >= limit) {
      res.set("Retry-After", String(Math.ceil((entry.end - time) / 1000)));
      return res.status(429).json({ message });
    }
    entry.count++;
    next();
  };
}

module.exports = createRateLimit;
