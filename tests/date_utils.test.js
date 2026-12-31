const test = require("node:test");
const assert = require("node:assert/strict");

const {
  collectDatePaths,
  toDate,
  toDateTimeLocal,
  transformDateValues
} = require("../scripts/date_utils.js");

test("collects dates in objects and arrays", () => {
  const value = {
    date: new Date("2025-01-02T03:04:05.006Z"),
    nested: [{ date: new Date("2025-02-03T04:05:06.007Z") }],
    dates: [new Date("2025-03-04T05:06:07.008Z")]
  };

  assert.deepEqual([...collectDatePaths(value, "Module.config")].sort(), [
    "Module.config.date",
    "Module.config.dates[]",
    "Module.config.nested[].date"
  ]);
});

test("converts all collected form values and restores Date instances", () => {
  const date = new Date("2025-01-02T03:04:05.006Z");
  const localValue = toDateTimeLocal(date);
  const value = {
    Module: {
      config: {
        date,
        dates: [date],
        nested: [{ date }]
      }
    }
  };
  const paths = [
    "Module.config.date",
    "Module.config.dates[]",
    "Module.config.nested[].date"
  ];

  transformDateValues(value, paths, toDateTimeLocal);
  assert.equal(value.Module.config.date, localValue);
  assert.equal(value.Module.config.dates[0], localValue);
  assert.equal(value.Module.config.nested[0].date, localValue);

  transformDateValues(value, paths, toDate);
  assert.ok(value.Module.config.date instanceof Date);
  assert.equal(value.Module.config.date.getTime(), date.getTime());
  assert.ok(value.Module.config.dates[0] instanceof Date);
  assert.ok(value.Module.config.nested[0].date instanceof Date);
});

test("applies module paths to multiple module instances", () => {
  const date = new Date("2025-01-02T03:04:05.006Z");
  const value = {
    Module: [
      { config: { date } },
      { config: { date: new Date(date.getTime() + 1000) } }
    ]
  };

  transformDateValues(value, ["Module.config.date"], toDateTimeLocal);
  transformDateValues(value, ["Module.config.date"], toDate);

  assert.ok(value.Module.every((item) => item.config.date instanceof Date));
});

test("keeps missing and empty date values unchanged", () => {
  const value = { Module: { config: { date: "" } } };
  transformDateValues(value, ["Module.config.date"], toDate);
  assert.equal(value.Module.config.date, "");

  transformDateValues(value, ["Module.config.missing"], toDate);
  assert.deepEqual(value, { Module: { config: { date: "" } } });
});

test("reports the path for invalid dates", () => {
  const value = { Module: { config: { date: "invalid" } } };
  assert.throws(
    () => transformDateValues(value, ["Module.config.date"], toDate),
    /Invalid date value at "Module\.config\.date"/
  );
});

