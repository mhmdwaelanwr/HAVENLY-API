const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { db_connection } = require("../config/db");

test("concurrent requests share a connection and failed attempts can retry", async (t) => {
  const old = process.env.DB;
  process.env.DB = "mongodb://localhost:27017";
  t.after(() => { if (old === undefined) delete process.env.DB; else process.env.DB = old; });
  let calls = 0;
  t.mock.method(mongoose, "connect", async () => {
    calls++;
    if (calls === 1) throw new Error("temporary failure");
    return mongoose;
  });
  await assert.rejects(db_connection(), /temporary failure/);
  await Promise.all([db_connection(), db_connection()]);
  assert.equal(calls, 2);
});
