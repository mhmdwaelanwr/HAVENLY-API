const mongoose = require("mongoose");

const db_connection = async () => {
  const db = process.env.DB || process.env.MONGODB_URI;
  if (!db) throw new Error("DB is required");

  await mongoose.connect(db, {
    dbName: process.env.MONGODB_DB || "havenly_dev",
    serverSelectionTimeoutMS: 10000,
  });
  console.log("DB Connected");
};

module.exports = { db_connection };
