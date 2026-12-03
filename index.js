const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const { db_connection } = require("./config/db");
const custom_error = require("./middlewares/error.middleware");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to HAVENLY API");
});

app.get("/api/health", async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 3000 });
      return res.status(200).json({ status: "ok", database: "connected" });
    }
  } catch {
    // The database did not respond.
  }
  res.status(503).json({ status: "not_ready", database: "disconnected" });
});

// Register the team's routes here, before the 404 handler.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(custom_error);

if (require.main === module) {
  db_connection()
    .then(() => {
      const server = app.listen(port, () => {
        console.log(`Server running on port ${port}`);
      });
      server.on("error", () => {
        console.error("Server failed to start. Check PORT.");
        process.exit(1);
      });
    })
    .catch(() => {
      console.error("Startup failed. Check PORT, DB and Atlas access.");
      process.exit(1);
    });
}

module.exports = app;
