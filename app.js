const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const custom_error = require("./middlewares/error.middleware");

const app = express();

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
  } catch (err) {
    return res.status(503).json({ status: "not_ready", database: "disconnected" });
  }

  res.status(503).json({ status: "not_ready", database: "disconnected" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(custom_error);

module.exports = app;
