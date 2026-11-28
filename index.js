const express = require("express");
require("dotenv").config();
const { db_connection } = require("./config/db");

const app = express();
const port = process.env.PORT;

app.use(express.json());

db_connection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch(() => {
    console.log("Database connection failed");
  });
