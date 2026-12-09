const dns = require("dns");
const mongoose = require("mongoose");

let pendingConnection = null;

const db_connection = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (pendingConnection) return pendingConnection;
  const db = process.env.DB || process.env.MONGODB_URI;
  if (!db) throw new Error("DB is required");

  // Node's c-ares resolver defaults to loopback on some Windows setups, causing querySrv ECONNREFUSED.
  if (
    db.startsWith("mongodb+srv://") &&
    dns.getServers().every((server) => server === "127.0.0.1" || server === "::1")
  ) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  pendingConnection = mongoose.connect(db, {
    maxPoolSize: 5,
    dbName: process.env.MONGODB_DB || "havenly_dev",
    serverSelectionTimeoutMS: 10000,
  }).then(() => {
    console.log("DB Connected");
    return mongoose.connection;
  }).finally(() => {
    pendingConnection = null;
  });
  return pendingConnection;
};

module.exports = { db_connection };
