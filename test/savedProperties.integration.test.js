const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

// Supply a dedicated, disposable test DB. Never drop a database or clear another member's list.
test("saved-property HTTP contract on MongoDB", { skip: !process.env.HAVENLY_TEST_URI }, async t => {
  const mongoose = require("mongoose");
  const app = require("../app");
  const User = require("../models/user/user.model");
  const Property = require("../models/property/property.model");
  const Favorite = require("../models/favorite/favorite.model");
  const Compare = require("../models/compare/compare.model");
  const Recent = require("../models/recent/recent.model");
  const { signToken } = require("../utils/token");
  process.env.JWT_SECRET ||= require("node:crypto").randomBytes(32).toString("hex");

  await mongoose.connect(process.env.HAVENLY_TEST_URI, { serverSelectionTimeoutMS: 10000 });
  const users = Array.from({ length: 2 }, () => new mongoose.Types.ObjectId());
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    try {
      await Promise.all([Favorite, Compare, Recent, User].map(Model =>
        Model.deleteMany({ _id: { $in: users } })));
      await Property.deleteMany({ owner: users[0] });
    } finally {
      await mongoose.disconnect();
    }
  });
  await once(server, "listening");
  await User.insertMany(users.map(_id => ({
    _id, full_name: "Test Member", email: _id + "@example.invalid", password: "unused", phone: "000",
  })));
  const tokens = users.map(_id => signToken({ _id, role: "member" }));
  const listings = await Property.insertMany(Array.from({ length: 12 }, (_, i) => ({
    title: "Integration fixture " + i, location: "Test", purpose: "buy", type: "Apartment",
    price: 100, area: 50, owner: users[0], status: i === 11 ? "Draft" : "Published",
  })));
  const ids = listings.map(doc => doc.id);
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  function request(method, path, propertyId, member = 0) {
    return fetch(base + path, {
      method, headers: { Authorization: "Bearer " + tokens[member], "Content-Type": "application/json" },
      body: propertyId === undefined ? undefined : JSON.stringify({ propertyId }),
    });
  }
  async function list(path, member = 0) {
    const res = await request("GET", path, undefined, member);
    assert.equal(res.status, 200);
    return (await res.json()).data.map(p => p.id);
  }
  for (const group of ["favorites", "compare", "recently-viewed"]) {
    assert.equal((await request("POST", group, "bad-id")).status, 400);
    assert.equal((await request("POST", group, ids[11])).status, 404);
    assert.equal((await request("POST", group, ids[0])).status, 204);
    assert.equal((await request("POST", group, ids[0])).status, 204);
    assert.deepEqual(await list(group), [ids[0]]);
    assert.deepEqual(await list(group, 1), []);
    assert.equal((await request("DELETE", group + "/" + ids[0])).status, 204);
    assert.deepEqual(await list(group), []);
  }
  const racing = await Promise.all(ids.slice(0, 4).map(id => request("POST", "compare", id)));
  assert.deepEqual(racing.map(r => r.status).sort(), [204, 204, 204, 409]);
  assert.equal((await list("compare")).length, 3);
  assert.equal((await request("DELETE", "compare")).status, 204);
  assert.deepEqual(await list("compare"), []);

  for (const id of ids.slice(0, 11)) assert.equal((await request("POST", "recently-viewed", id)).status, 204);
  const expected = ids.slice(1, 11).reverse();
  assert.deepEqual(await list("recently-viewed"), expected);
  assert.equal((await request("POST", "recently-viewed", ids[1])).status, 204);
  assert.deepEqual(await list("recently-viewed"), [ids[1], ...expected.slice(0, 9)]);
  assert.equal((await request("DELETE", "recently-viewed")).status, 204);
  assert.deepEqual(await list("recently-viewed"), []);
});
