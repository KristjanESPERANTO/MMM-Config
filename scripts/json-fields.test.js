const assert = require("node:assert/strict");
const test = require("node:test");
const vm = require("node:vm");
const { decodeJsonFields, mapJsonFields, protectJsonFields } = require("../json-fields.js");

const rawField = { type: "string", jsonValue: true };
const config = { properties: { payload: rawField, targets: { items: rawField } } };
const schema = { properties: { Probe: { items: { properties: { config } } } } };

test("JSON fields round-trip inside arrays of module instances without changing other fields", () => {
  const original = { Probe: [
    { config: { payload: { "a.b": [false, null, 2] }, targets: ["Family", { displayName: "Work" }] } },
    { config: { payload: null, targets: [0, true, "", []], untouched: "123" } }
  ] };
  const formValues = mapJsonFields(schema, original, value => JSON.stringify(value));
  assert.equal(formValues.Probe[1].config.payload, "null");
  assert.equal(formValues.Probe[1].config.targets[2], '\"\"');
  assert.deepEqual(decodeJsonFields(schema.properties, formValues), original);
  assert.equal(original.Probe[1].config.payload, null);
});

test("empty JSON inputs are omitted and invalid inputs report the concrete field", () => {
  assert.deepEqual(decodeJsonFields(schema.properties, { Probe: [{ config: { payload: "", targets: [" ", "null"] } }] }), {
    Probe: [{ config: { targets: [null] } }]
  });
  assert.throws(() => decodeJsonFields(schema.properties, { Probe: [{ config: { targets: ["{"] } }] }),
    /Invalid JSON in Probe\[0\]\.config\.targets\[0\]/);
});

test("writing a JS config preserves raw JSON through legacy text formatting", () => {
  const original = [{ module: "Probe", config: {
    payload: JSON.parse('{"a.b":"embedded \\"quotes\\" and :: and ~~","__proto__":{"safe":true}}'),
    targets: [null, 9, "::"]
  } }];
  const safe = protectJsonFields(original, () => config);
  const formatted = JSON.stringify(safe.modules).replace(/\\"/g, '"').replace(/::/g, "=:=").replace(/~~/g, "f:");
  const restored = vm.runInNewContext(safe.restore(formatted));
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), original);
  assert.equal(Object.hasOwn(restored[0].config.payload, "__proto__"), true);
});
