const { createHash } = require("node:crypto");
const { isIP } = require("node:net");
const RateLimitWindow = require("../models/rateLimitWindow.model");

function enquiryClientIp(req) {
  const forwarded = process.env.VERCEL === "1" && req.get("x-vercel-forwarded-for")?.trim();
  return forwarded && isIP(forwarded) ? forwarded : req.ip;
}

function createEnquiryRateLimit({ scope, limit, keyForRequest, message, windowMs = 60_000 }) {
  const reset = { $lte: [{ $ifNull: ["$expiresAt", new Date(0)] }, "$$NOW"] };
  const update = [{ $set: {
    count: { $cond: [reset, 1, { $add: ["$count", 1] }] },
    expiresAt: { $cond: [reset, { $add: ["$$NOW", windowMs] }, "$expiresAt"] },
  } }];

  return async (req, res, next) => {
    const key = createHash("sha256").update(String(keyForRequest(req))).digest("hex");
    const filter = { _id: `${scope}:${key}` };
    const recordWindow = () => RateLimitWindow.findOneAndUpdate(filter, update, {
      upsert: true,
      returnDocument: "after",
      updatePipeline: true,
    }).lean();

    let window;
    try {
      window = await recordWindow();
    } catch (error) {
      if (error.code !== 11000) throw error;
      window = await recordWindow();
    }
    if (window.count > limit) {
      const seconds = Math.max(1, Math.ceil((window.expiresAt - Date.now()) / 1000));
      res.set("Retry-After", String(seconds));
      return res.status(429).json({ message });
    }
    next();
  };
}

module.exports = { createEnquiryRateLimit, enquiryClientIp };
