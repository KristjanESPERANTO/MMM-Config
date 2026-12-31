"use strict";

function collectDatePaths(value, path, result = new Set()) {
  if (value instanceof Date) {
    result.add(path);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectDatePaths(item, `${path}[]`, result));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) =>
      collectDatePaths(item, `${path}.${key}`, result)
    );
  }
  return result;
}

function transformDateValues(root, paths, transform) {
  paths.forEach((path) => transformPath(root, path.split("."), transform, path));
  return root;
}

function transformPath(value, segments, transform, path) {
  if (value == null) return;

  if (Array.isArray(value) && !segments[0]?.endsWith("[]")) {
    value.forEach((item) => transformPath(item, segments, transform, path));
    return;
  }

  if (!segments.length || typeof value !== "object") return;
  const wildcard = segments[0].endsWith("[]");
  const key = wildcard ? segments[0].slice(0, -2) : segments[0];
  if (!Object.hasOwn(value, key)) return;

  if (segments.length > 1) {
    transformPath(value[key], segments.slice(1), transform, path);
    return;
  }

  try {
    value[key] = wildcard
      ? value[key]?.map((item) =>
          item == null || item === "" ? item : transform(item)
        )
      : value[key] == null || value[key] === ""
        ? value[key]
        : transform(value[key]);
  } catch (error) {
    throw new Error(`Invalid date value at "${path}": ${error.message}`);
  }
}

function toDateTimeLocal(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`"${value}" is not a valid date`);
  }
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, -1);
}

function toDate(value) {
  if (value instanceof Date) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`"${value}" is not a valid date`);
  }
  return date;
}

module.exports = {
  collectDatePaths,
  toDate,
  toDateTimeLocal,
  transformDateValues
};
