const { Schema, model } = require("mongoose");

const rateLimitWindowSchema = new Schema({
  _id: String,
  count: Number,
  expiresAt: Date,
}, { versionKey: false });

rateLimitWindowSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = model("RateLimitWindow", rateLimitWindowSchema);
