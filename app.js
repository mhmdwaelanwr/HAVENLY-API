const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { db_connection } = require("./config/db");
const custom_error = require("./middlewares/error.middleware");

const auth_router = require("./routes/auth/auth.routes");
const property_router = require("./routes/property/property.routes");
const favorite_router = require("./routes/favorite/favorite.routes");
const compare_router = require("./routes/compare/compare.routes");
const recent_router = require("./routes/recent/recent.routes");
const enquiry_router = require("./routes/enquiry/enquiry.routes");
const admin_router = require("./routes/admin/admin.routes");

const app = express();

const client_origin = process.env.NODE_ENV === "production" || process.env.VERCEL
  ? "https://havenly-kappa.vercel.app"
  : process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({
  origin: client_origin,
  credentials: false,
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Retry-After"],
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to HAVENLY API");
});

app.get("/api/health", async (req, res) => {
  try {
    await db_connection();
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 3000 });
      return res.status(200).json({ status: "ok", database: "connected" });
    }
  } catch (err) {
    return res.status(503).json({ status: "not_ready", database: "disconnected" });
  }

  res.status(503).json({ status: "not_ready", database: "disconnected" });
});

app.use("/api", async (req, res, next) => {
  try {
    await db_connection();
    next();
  } catch (err) {
    console.error("MongoDB connection failed", err?.name, err?.code);
    res.status(503).json({ message: "Database unavailable" });
  }
});

app.use("/api", auth_router);
app.use("/api/properties", property_router);
app.use("/api/favorites", favorite_router);
app.use("/api/compare", compare_router);
app.use("/api/recently-viewed", recent_router);
app.use("/api/enquiries", enquiry_router);
app.use("/api/admin", admin_router);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(custom_error);

module.exports = app;
