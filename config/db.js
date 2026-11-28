const mongoose = require("mongoose");

const db_connection = async () => {
  await mongoose.connect(process.env.DB, {
    dbName: process.env.MONGODB_DB
  });
  console.log("DB Connected");
};

module.exports = { db_connection };
