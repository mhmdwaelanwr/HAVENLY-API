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
