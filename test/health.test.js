const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../index");

test("API starter without a database connection", async () => {
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const url = `http://127.0.0.1:${server.address().port}`;

    const health = await fetch(url + "/api/health");
    assert.equal(health.status, 503);
    assert.deepEqual(await health.json(), {
      status: "not_ready", database: "disconnected",
    });

    const home = await fetch(url + "/");
    assert.equal(home.status, 200);

    const missing = await fetch(url + "/api/missing");
    assert.equal(missing.status, 404);

    const malformed = await fetch(url + "/api/missing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    assert.equal(malformed.status, 400);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
