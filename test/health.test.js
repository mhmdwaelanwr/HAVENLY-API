const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../app");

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

    const routes = [
      ["GET","/api/properties"],
      ["GET","/api/properties/507f1f77bcf86cd799439011"],
      ["POST","/api/enquiries"],
      ["GET","/api/admin/properties"],
      ["GET","/api/admin/properties/507f1f77bcf86cd799439011"],
      ["POST","/api/admin/properties"],
      ["PATCH","/api/admin/properties/507f1f77bcf86cd799439011"],
      ["DELETE","/api/admin/properties/507f1f77bcf86cd799439011"],
    ];

    for (const [method, path] of routes) {
      const response = await fetch(url + path, { method });
      assert.equal(response.status, 501);
      assert.deepEqual(await response.json(), { message: "Feature not implemented" });
    }

    const protectedLists = [
      ["GET","/api/favorites"],
      ["POST","/api/favorites"],
      ["DELETE","/api/favorites/507f1f77bcf86cd799439011"],
      ["GET","/api/compare"],
      ["POST","/api/compare"],
      ["DELETE","/api/compare"],
      ["DELETE","/api/compare/507f1f77bcf86cd799439011"],
      ["GET","/api/recently-viewed"],
      ["POST","/api/recently-viewed"],
      ["DELETE","/api/recently-viewed"],
      ["DELETE","/api/recently-viewed/507f1f77bcf86cd799439011"],
    ];
    for (const [method, path] of protectedLists) {
      const response = await fetch(url + path, { method });
      assert.equal(response.status, 401, method + " " + path);
    }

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
