const mongoose = require("mongoose");

module.exports = () => new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  properties: [{ type: mongoose.Schema.Types.ObjectId, ref: "Property" }],
}, { versionKey: false });
