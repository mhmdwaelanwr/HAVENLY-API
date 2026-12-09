const mongoose = require("mongoose");

// The authenticated user's ID is the primary key of each list.
module.exports = () => new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  properties: [{ type: mongoose.Schema.Types.ObjectId, ref: "Property" }],
}, { versionKey: false });
