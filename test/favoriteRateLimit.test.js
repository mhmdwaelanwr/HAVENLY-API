const { test } = require("node:test");
const assert = require("node:assert/strict");
const createRateLimit = require("../middlewares/favoriteRateLimit");

test("favorites quota is per user, returns Retry-After and resets at the window boundary", () => {
  let time = 0;
  const middleware = createRateLimit({ limit: 2, windowMs: 1000, now: () => time });
  function request(id) {
    const res = {
      code: 200, headers: {},
      set(name, value) { this.headers[name] = value; },
      status(code) { this.code = code; return this; },
      json() {},
    };
    middleware({ user: { _id: id } }, res, () => {});
    return res;
  }
  assert.equal(request("alice").code, 200);
  assert.equal(request("alice").code, 200);
  const blocked = request("alice");
  assert.equal(blocked.code, 429);
  assert.equal(blocked.headers["Retry-After"], "1");
  assert.equal(request("bob").code, 200);
  time = 1000;
  assert.equal(request("alice").code, 200);
});
