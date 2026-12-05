const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../app");

const send = (url, method, body, headers = {}) =>
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test("auth validation and protection without a database", async () => {
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const url = `http://127.0.0.1:${server.address().port}/api`;

    const emptyRegister = await send(url + "/auth/register", "POST", {});
    assert.equal(emptyRegister.status, 400);

    const adminRegister = await send(url + "/auth/register", "POST", {
      full_name: "Test User",
      email: "test@example.com",
      password: "Test12345",
      phone: "01012345678",
      role: "admin",
    });
    assert.equal(adminRegister.status, 400);
    assert.deepEqual(await adminRegister.json(), {
      message: "Role must be member or owner",
    });

    const weakPassword = await send(url + "/auth/register", "POST", {
      full_name: "Test User",
      email: "test@example.com",
      password: "12345678",
      phone: "01012345678",
      role: "member",
    });
    assert.equal(weakPassword.status, 400);

    const emptyLogin = await send(url + "/auth/login", "POST", {});
    assert.equal(emptyLogin.status, 400);

    const noToken = await send(url + "/users/me", "GET");
    assert.equal(noToken.status, 401);
    assert.deepEqual(await noToken.json(), {
      message: "Authentication required",
    });

    const badToken = await send(url + "/users/me", "GET", undefined, {
      Authorization: "Bearer not-a-real-token",
    });
    assert.equal(badToken.status, 401);

    const patchNoToken = await send(url + "/users/me", "PATCH", {
      full_name: "Someone",
    });
    assert.equal(patchNoToken.status, 401);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
