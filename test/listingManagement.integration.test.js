const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");

test("listing ownership, paginated lists, enquiry privacy and user management", {
  skip: !process.env.HAVENLY_TEST_URI,
}, async t => {
  const mongoose = require("mongoose");
  const bcrypt = require("bcryptjs");
  const app = require("../app");
  const cloudinary = require("../config/cloudinary");
  const User = require("../models/user/user.model");
  const RateLimitWindow = require("../models/rateLimitWindow.model");
  const { createEnquiryRateLimit } = require("../middlewares/enquiryRateLimit.middleware");
  const { signToken } = require("../utils/token");
  process.env.JWT_SECRET ||= randomBytes(32).toString("hex");

  const dbName = `havenly_management_test_${randomBytes(8).toString("hex")}`;
  await mongoose.connect(process.env.HAVENLY_TEST_URI, { dbName, serverSelectionTimeoutMS: 10000 });
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    try {
      await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function request(method, path, expected, { token, body } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    assert.equal(response.status, expected, `${method} ${path}: ${await response.clone().text()}`);
    return response;
  }
  const get = async (path, token) => (await request("GET", path, 200, { token })).json();
  const register = async (name, role) => {
    const response = await request("POST", "/auth/register", 201, {
      body: { full_name: name, email: `${name}@example.invalid`, password: "test-only", phone: "01000000000", role },
    });
    return response.json();
  };
  const owner = await register("owner-one", "owner");
  const other = await register("owner-two", "owner");
  const member = await register("member", "admin");
  assert.equal(member.user.role, "member");
  await User.init();
  const admin = await User.create({
    full_name: "Admin", email: "admin@example.invalid", phone: "000",
    password: await bcrypt.hash("test-only", 4), role: "admin",
  });
  await assert.rejects(User.create({
    full_name: "Second Admin", email: "second-admin@example.invalid", phone: "000",
    password: admin.password, role: "admin",
  }), error => error.code === 11000 && error.keyPattern.role === 1);
  const adminToken = signToken(admin);

  const property = {
    title: "Cairo property", location: "New Cairo (East)", purpose: "buy", type: "Apartment",
    price: 500, area: 120, status: "Published", bedrooms: 2,
  };
  const create = async (token, body) => {
    const response = await request("POST", "/admin/properties", 201, { token, body });
    return (await response.json()).data;
  };
  const published = await create(owner.token, { ...property, owner: other.user.id });
  const draft = await create(owner.token, { ...property, title: "Private draft", status: "Draft" });
  const othersListing = await create(other.token, { ...property, title: "Alexandria property", location: "Alexandria", price: 600 });
  assert.equal(published.owner, owner.user.id);
  const firstPage = await get("/properties?limit=1&sortBy=low");
  assert.deepEqual(firstPage.pagination, {
    currentPage: 1, limit: 1, totalProperties: 2, totalPages: 2, hasNextPage: true, hasPrevPage: false,
  });
  assert.deepEqual(firstPage.data.map(item => item.id), [published.id]);
  assert.deepEqual((await get("/properties?limit=1&sortBy=low&page=2")).data.map(item => item.id), [othersListing.id]);
  assert.deepEqual((await get("/properties?location=%28east%29&bedrooms=2")).data.map(item => item.id), [published.id]);
  assert.deepEqual((await get("/properties?location=%5B")).data, []);
  await request("GET", "/properties?page=0", 400);
  await request("GET", "/properties?limit=101", 400);
  await request("GET", `/properties/${draft.id}`, 404);
  assert.equal((await get(`/properties/${published.id}`)).data.id, published.id);
  const mine = await get("/properties/mine?limit=1", owner.token);
  assert.equal(mine.pagination.totalProperties, 2);
  assert.deepEqual(mine.summary, { published: 1, drafts: 1 });
  assert.deepEqual(new Set((await get("/properties/mine", owner.token)).data.map(item => item.id)), new Set([draft.id, published.id]));
  await request("GET", "/properties/mine", 403, { token: member.token });
  await request("GET", `/admin/properties/${draft.id}`, 404, { token: other.token });
  const managedPath = `/admin/properties/${published.id}`;
  for (const token of [other.token, adminToken]) {
    await request("PATCH", managedPath, 404, { token, body: { title: "Unauthorized change" } });
    await request("DELETE", managedPath, 404, { token });
    const body = new FormData();
    body.append("images", new Blob(["fixture"], { type: "image/png" }), "fixture.png");
    const imageUpdate = await fetch(`${base}/properties/${published.id}/images`, {
      method: "PATCH", headers: { Authorization: `Bearer ${token}` }, body,
    });
    assert.equal(imageUpdate.status, 404);
  }
  await request("PATCH", managedPath, 403, { token: member.token, body: { title: "Unauthorized change" } });
  const edited = await request("PATCH", managedPath, 200, {
    token: owner.token, body: { title: "Updated property", owner: other.user.id },
  });
  assert.equal((await edited.json()).data.owner, owner.user.id);
  assert.equal((await get(`/properties/${published.id}`)).data.title, "Updated property");

  const enquiry = {
    propertyId: published.id, fullName: "Test Visitor", email: "visitor@example.invalid",
    phone: "01000000000", message: "Is the property available?",
  };
  const sent = await request("POST", "/enquiries", 201, {
    body: { ...enquiry, owner: other.user.id, status: "resolved" },
  });
  const createdEnquiry = (await sent.json()).data;
  assert.deepEqual(createdEnquiry, { id: createdEnquiry.id, status: "pending" });
  await request("POST", "/enquiries", 404, { body: { ...enquiry, propertyId: draft.id } });
  await request("POST", "/enquiries", 400, { body: { ...enquiry, email: "invalid-email" } });
  await request("POST", "/enquiries", 201, { body: enquiry });
  await request("POST", "/enquiries", 201, { body: { ...enquiry, propertyId: othersListing.id } });
  const limited = await request("POST", "/enquiries", 429, { body: enquiry });
  assert.ok(Number(limited.headers.get("Retry-After")) > 0);

  const sharedQuota = { scope: "test-shared-enquiries", limit: 3, keyForRequest: () => "test-client" };
  const instances = [createEnquiryRateLimit(sharedQuota), createEnquiryRateLimit(sharedQuota)];
  async function consume(middleware) {
    const response = {
      code: 200, headers: {}, set(name, value) { this.headers[name] = value; },
      status(code) { this.code = code; return this; }, json() {},
    };
    await middleware({}, response, () => {});
    return response.code;
  }
  const acrossInstances = await Promise.all(Array.from({ length: 6 }, (_, index) => consume(instances[index % 2])));
  assert.deepEqual(acrossInstances.sort(), [200, 200, 200, 429, 429, 429]);
  await RateLimitWindow.updateOne({ _id: /^test-shared-enquiries:/ }, { expiresAt: new Date(0) });
  assert.equal(await consume(instances[1]), 200);

  await request("GET", "/enquiries", 401);
  await request("GET", "/enquiries", 403, { token: member.token });
  await request("GET", "/enquiries/all", 403, { token: owner.token });
  const ownerInbox = await get("/enquiries?limit=1", owner.token);
  assert.equal(ownerInbox.pagination.totalProperties, 2);
  assert.equal(ownerInbox.data[0].propertyId, published.id);
  const otherInbox = await get("/enquiries", other.token);
  assert.deepEqual(otherInbox.data.map(item => item.propertyId), [othersListing.id]);
  assert.equal((await get("/enquiries/all?limit=1", adminToken)).pagination.totalProperties, 3);
  const enquiryStatus = `/enquiries/${createdEnquiry.id}/status`;
  await request("PATCH", enquiryStatus, 404, { token: other.token, body: { status: "resolved" } });
  await request("PATCH", enquiryStatus, 400, { token: owner.token, body: { status: "invalid" } });
  await request("PATCH", enquiryStatus, 200, { token: owner.token, body: { status: "read", message: "Ignored" } });
  const updated = await request("PATCH", enquiryStatus, 200, { token: adminToken, body: { status: "resolved" } });
  assert.equal((await updated.json()).data.message, enquiry.message);

  await request("GET", "/admin/dashboard", 403, { token: owner.token });
  await request("GET", "/admin/users", 403, { token: owner.token });
  const users = await get("/admin/users?limit=2", adminToken);
  assert.equal(users.pagination.totalProperties, 4);
  assert.equal(users.data.length, 2);
  assert.ok(users.data.every(user => !Object.hasOwn(user, "password")));
  const userPath = `/admin/users/${owner.user.id}`;
  const user = (await get(userPath, adminToken)).data;
  assert.equal(user.status, "active");
  assert.equal(user.password, undefined);
  await request("PATCH", `/admin/users/${admin.id}/status`, 400, { token: adminToken, body: { status: "suspended" } });
  await request("PATCH", `${userPath}/status`, 200, { token: adminToken, body: { status: "suspended", role: "admin" } });
  await request("GET", "/users/me", 403, { token: owner.token });
  await request("POST", "/auth/login", 403, { body: { email: owner.user.email, password: "test-only" } });
  const stats = (await get("/admin/dashboard", adminToken)).data;
  const { featured, totalValue, averagePrice, byType, byCity, byPurpose, latest, ...counts } = stats;
  assert.deepEqual(counts, {
    users: 4, activeUsers: 3, suspendedUsers: 1, listings: 3,
    publishedListings: 2, draftListings: 1, enquiries: 3, pendingEnquiries: 2,
  });
  assert.equal(totalValue, 1600);
  assert.equal(averagePrice, 533);
  assert.equal(featured, 0);
  assert.deepEqual(byType, [{ label: "Apartment", count: 3 }]);
  assert.deepEqual(byPurpose, [{ label: "For sale", count: 3 }]);
  assert.deepEqual(byCity, [{ label: "New Cairo (East)", count: 2 }, { label: "Alexandria", count: 1 }]);
  assert.ok(latest.some(item => item.id === published.id));
  await request("PATCH", `${userPath}/status`, 200, { token: adminToken, body: { status: "active" } });
  assert.equal((await get("/users/me", owner.token)).role, "owner");
  await request("DELETE", managedPath, 204, { token: owner.token });
  await request("GET", `/properties/${published.id}`, 404);
  const retained = (await get("/enquiries", owner.token)).data.find(item => item.id === createdEnquiry.id);
  assert.equal(retained.status, "resolved");
  assert.equal(retained.propertyTitle, "Updated property");

  let uploaded = 0;
  let failCleanup = false;
  const deleted = [];
  t.mock.method(cloudinary.uploader, "upload_stream", (_options, callback) => ({
    end() {
      uploaded++;
      callback(null, {
        secure_url: `https://example.invalid/listing-image-${uploaded}.jpg`,
        public_id: `havenly/properties/listing-image-${uploaded}`,
      });
    },
  }));
  t.mock.method(cloudinary.uploader, "destroy", async (id, options) => {
    assert.equal(options.invalidate, true);
    deleted.push(id);
    if (failCleanup) throw new Error("Temporary provider failure");
    return { result: "ok" };
  });
  async function submitImage(method, path, listing, expected) {
    const body = new FormData();
    body.append("property", JSON.stringify(listing));
    body.append("images", new Blob(["fixture"], { type: "image/jpeg" }), "fixture.jpg");
    const response = await fetch(base + path, {
      method, headers: { Authorization: `Bearer ${owner.token}` }, body,
    });
    assert.equal(response.status, expected, await response.clone().text());
    return response.json();
  }

  const createdWithImage = (await submitImage("POST", "/admin/properties", {
    ...property, imageAssets: [{ image_id: "untrusted-client-id" }],
  }, 201)).data;
  const imagePath = `/admin/properties/${createdWithImage.id}`;
  assert.equal(createdWithImage.image, "https://example.invalid/listing-image-1.jpg");
  assert.deepEqual(createdWithImage.imageAssets.map(asset => asset.image_id), ["havenly/properties/listing-image-1"]);
  const replaced = (await submitImage("PATCH", imagePath, { title: "A replacement image" }, 200)).data;
  assert.equal(replaced.image, "https://example.invalid/listing-image-2.jpg");
  assert.deepEqual(replaced.images, [replaced.image]);
  assert.equal(replaced.imageAssets.length, 2);
  await submitImage("PATCH", imagePath, { title: "" }, 400);
  assert.deepEqual(deleted, ["havenly/properties/listing-image-3"]);
  assert.equal((await get(imagePath, owner.token)).data.image, replaced.image);

  failCleanup = true;
  await request("DELETE", imagePath, 502, { token: owner.token });
  await request("GET", `/properties/${replaced.id}`, 404);
  assert.equal((await get(imagePath, owner.token)).data.deletionPending, true);
  await request("PATCH", imagePath, 404, { token: owner.token, body: { status: "Published" } });
  failCleanup = false;
  await request("DELETE", imagePath, 204, { token: owner.token });
  await request("GET", imagePath, 404, { token: owner.token });
  assert.deepEqual(deleted.slice(-2), replaced.imageAssets.map(asset => asset.image_id));
});
