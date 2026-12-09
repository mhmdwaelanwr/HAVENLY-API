const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");

if (Number(process.versions.node.split(".")[0]) < 22) {
  console.error("Node.js 22 or later is required.");
  process.exit(1);
}

const root = path.resolve(__dirname, "..");
const envPath = path.join(root, ".env");
if (fs.existsSync(envPath)) {
  console.log(".env already exists; no changes made.");
} else {
  const template = fs.readFileSync(path.join(root, ".env.example"), "utf8");
  const content = template.replace(/^JWT_SECRET=.*$/m, "JWT_SECRET=" + randomBytes(32).toString("hex"));
  fs.writeFileSync(envPath, content, { flag: "wx", mode: 0o600 });
  console.log(".env created with a local JWT secret.");
}
console.log("Set DB to your private Atlas URI and CLIENT_ORIGIN to your frontend origin before npm run dev.");
