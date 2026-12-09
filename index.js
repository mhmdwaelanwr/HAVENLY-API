require("dotenv").config();
const app = require("./app");
const { db_connection } = require("./config/db");

const port = Number(process.env.PORT || 5000);

db_connection()
  .then(() => {
    const server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

    server.on("error", () => {
      console.log("Server failed to start. Check PORT.");
      process.exit(1);
    });
  })
  .catch((err) => {
    console.log("Database connection failed. Check DB and Atlas access.", err?.message || err);
    process.exit(1);
  });