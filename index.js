const express = require("express");
require("dotenv").config();

const { db_connection } = require("./config/db");
const propertyRoutes = require("./routes/property/property.routes");

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

// Property Routes
app.use("/api/properties", propertyRoutes);

db_connection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.log("Database connection failed:", error.message);
  });