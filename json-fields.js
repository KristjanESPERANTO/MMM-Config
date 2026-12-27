(function () {
  function mapJsonFields(schema, value, transform, path = "") {
    if (schema?.jsonValue) return transform(value, path);
    if (Array.isArray(value) && schema?.items) {
      return value.map((item, index) => mapJsonFields(schema.items, item, transform, `${path}[${index}]`))
        .filter(item => item !== undefined);
    }
    if (!schema?.properties || !value || typeof value !== "object" || Array.isArray(value)) return value;

    const result = { ...value };
    for (const [name, property] of Object.entries(schema.properties)) {
      if (!Object.hasOwn(value, name)) continue;
      const mapped = mapJsonFields(property, value[name], transform, path ? `${path}.${name}` : name);
      if (mapped === undefined) delete result[name];
      else result[name] = mapped;
    }
    return result;
  }

  function decodeJsonFields(properties, values) {
    return mapJsonFields({ properties }, values, (text, path) => {
      if (typeof text === "string" && text.trim() === "") return undefined;
      try {
        if (typeof text !== "string") throw new TypeError();
        return JSON.parse(text);
      } catch {
        throw new Error(`Invalid JSON in ${path}`);
      }
    });
  }

  function protectJsonFields(modules, getConfigSchema) {
    const { randomUUID } = require("node:crypto");
    const prefix = `__MMM_JSON_${randomUUID()}_`;
    const literals = [];
    const protectedModules = modules.map(entry => {
      const schema = getConfigSchema(entry.module);
      return mapJsonFields({ properties: { config: schema } }, entry, value => {
        const token = `${prefix}${literals.length}__`;
        const json = JSON.stringify(value);
        literals.push(/"__proto__":/.test(json) ? `JSON.parse(${JSON.stringify(json)})` : json);
        return token;
      });
    });
    return {
      modules: protectedModules,
      restore: source => source.replace(new RegExp(`"${prefix}(\\d+)__"`, "g"), (token, index) => literals[index] ?? token)
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { mapJsonFields, decodeJsonFields, protectJsonFields };
  } else {
    window.decodeJsonFields = decodeJsonFields;
  }
})();
