const { test } = require("node:test");
const assert = require("node:assert/strict");
const { uploadBatch } = require("../services/cloudinary/upload_batch.service");

test("returns URL and public ID for each image", async () => {
  const result = await uploadBatch([{buffer: Buffer.from("x")}], async () => ({image_url:"https://example.com/x",image_id:"havenly/properties/x"}), async () => {});
  assert.deepEqual(result,[{image_url:"https://example.com/x",image_id:"havenly/properties/x"}]);
});
test("cleans up successful uploads when a later upload fails", async () => {
  let count = 0;
  const deleted = [];
  await assert.rejects(uploadBatch([{buffer:Buffer.from("a")},{buffer:Buffer.from("b")}], async () => {
    if (++count === 2) throw new Error("upload failed");
    return {image_url:"https://example.com/a",image_id:"havenly/properties/a"};
  }, async id => deleted.push(id)), /upload failed/);
  assert.deepEqual(deleted,["havenly/properties/a"]);
});
