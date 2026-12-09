const mongoose = require("mongoose");
const savedListSchema = require("../savedListSchema");

module.exports = mongoose.model("Favorite", savedListSchema());
