const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { findAnimationModule, loadAnimationNames } = require("./buildschema4");

async function withAnimationFile(source) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "mmm-config-"));
  const filename = path.join(directory, "animateCSS.js");
  await fs.writeFile(filename, source);
  return { directory, filename };
}

test("loads CommonJS animation exports", async (t) => {
  const fixture = await withAnimationFile(
    "module.exports = { AnimateCSSIn: ['fadeIn'], AnimateCSSOut: ['fadeOut'] };"
  );
  t.after(() => fs.rm(fixture.directory, { recursive: true, force: true }));

  const result = await loadAnimationNames(
    [{ source: "fixture", filename: fixture.filename }],
    false
  );

  assert.deepEqual(result, {
    animateIn: ["None", "fadeIn"],
    animateOut: ["None", "fadeOut"],
    present: true
  });
});

test("loads ESM animation exports", async (t) => {
  const fixture = await withAnimationFile(
    "export const AnimateCSSIn = ['zoomIn']; export const AnimateCSSOut = ['zoomOut'];"
  );
  t.after(() => fs.rm(fixture.directory, { recursive: true, force: true }));

  const result = await loadAnimationNames(
    [{ source: "fixture", filename: fixture.filename }],
    false
  );

  assert.deepEqual(result, {
    animateIn: ["None", "zoomIn"],
    animateOut: ["None", "zoomOut"],
    present: true
  });
});

test("returns empty animation lists when no module exists", async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "mmm-config-"));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));

  const result = await loadAnimationNames(
    [{ source: "missing", filename: path.join(directory, "animateCSS.js") }],
    false
  );

  assert.deepEqual(result, {
    animateIn: ["None"],
    animateOut: ["None"],
    present: false
  });
});
