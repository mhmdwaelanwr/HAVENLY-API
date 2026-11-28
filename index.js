require("dotenv").config();
const { once } = require("node:events");
const mongoose = require("mongoose");
const { createApp } = require("./app");
const { db_connection } = require("./config/db");

async function start() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid PORT");
  }
  await db_connection();
  const server = createApp().listen(port);
  await once(server, "listening");
  console.log("Server running on port " + port);
}

start().catch(async () => {
  console.error("Server startup failed. Check PORT, .env and MongoDB access.");
  try {
    await mongoose.disconnect();
  } finally {
    process.exitCode = 1;
  }
});
