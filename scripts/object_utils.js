function merge(target, source) {
  const result = Array.isArray(source)
    ? (Array.isArray(target) ? target : [])
    : (target != null && typeof target === "object" ? target : {});

  for (const key of Object.keys(source)) {
    if (["__proto__", "constructor", "prototype"].includes(key)) continue;

    const value = source[key];
    if (value === undefined) continue;

    const object = value !== null && typeof value === "object";
    const prototype = object ? Object.getPrototypeOf(value) : undefined;
    const nested = Array.isArray(value) || prototype === Object.prototype || prototype === null;
    result[key] = nested ? merge(result[key], value) : value;
  }

  return result;
}

module.exports = { merge };
