const { test } = require("node:test");
const assert = require("node:assert/strict");
const register = require("../controllers/auth/register.controller");
const login = require("../controllers/auth/login.controller");
const update = require("../controllers/user/update_profile.controller");

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}

test("register rejects non-string email", async () => {
  const res = response();
  await register({ body: { full_name: "Test User", email: {}, password: "password123", phone: "01012345678" } }, res);
  assert.equal(res.statusCode, 400);
});

test("login rejects non-string password", async () => {
  const res = response();
  await login({ body: { email: "test@example.com", password: {} } }, res);
  assert.equal(res.statusCode, 400);
});

test("profile rejects blank name without saving", async () => {
  const res = response();
  await update({ body: { full_name: "   " }, user: { save() { assert.fail("Invalid profile must not be saved"); } } }, res);
  assert.equal(res.statusCode, 400);
});

test("register rejects malformed email", async () => {
  const res = response();
  await register({ body: { full_name: "Test User", email: "invalid", password: "password123", phone: "01012345678" } }, res);
  assert.equal(res.statusCode, 400);
});

test("register rejects passwords exceeding bcrypt byte limit", async () => {
  const res = response();
  await register({ body: { full_name: "Test User", email: "test@example.com", password: "a".repeat(73), phone: "01012345678" } }, res);
  assert.equal(res.statusCode, 400);
});

test("auth rejects extra authorization header segments", async () => {
  const auth = require("../middlewares/auth.middleware");
  const res = response();
  await auth({ headers: { authorization: "Bearer token extra" } }, res, () => assert.fail("Unexpected authentication"));
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, "Authentication required");
});
