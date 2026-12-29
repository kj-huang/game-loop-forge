// A small JSON Schema validator: only the keywords design.schema.json uses,
// so the schema stays the single description of the format.

export const KEYWORDS = new Set([
  '$schema', '$defs', '$ref', 'title', 'description',
  'type', 'enum', 'oneOf', 'required', 'properties', 'additionalProperties',
  'items', 'minItems', 'maxItems', 'minLength', 'pattern', 'minimum', 'maximum',
]);

const typeOf = (value) => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
};

const matchesType = (value, type) =>
  type === 'integer' ? Number.isInteger(value)
  : type === 'number' ? Number.isFinite(value)
  : typeOf(value) === type;

const show = (value) => {
  const text = JSON.stringify(value) ?? String(value);
  return text.length > 40 ? `${text.slice(0, 37)}...` : text;
};

const join = (path, key) => (path ? `${path}.${key}` : key);

/** Returns a list of { path, message }. An empty list means the value fits. */
export function validate(value, schema, root = schema, path = '') {
  if (schema.$ref) {
    const target = schema.$ref.split('/').slice(1).reduce((node, key) => node[key], root);
    return validate(value, target, root, path);
  }

  const problem = (message) => [{ path, message }];

  if (schema.enum && !schema.enum.includes(value)) {
    return problem(`should be one of ${schema.enum.join(', ')}, not ${show(value)}`);
  }
  if (schema.oneOf) {
    const attempts = schema.oneOf.map((option) => validate(value, option, root, path));
    if (attempts.some((problems) => problems.length === 0)) return [];
    // Report against the option of the same shape, which is the one the author meant.
    const meant = schema.oneOf.findIndex((option) => {
      const target = option.$ref ? option.$ref.split('/').slice(1).reduce((node, key) => node[key], root) : option;
      return matchesType(value, target.type);
    });
    return meant >= 0 ? attempts[meant] : problem(`has a shape that is not allowed here: ${show(value)}`);
  }
  if (schema.type && !matchesType(value, schema.type)) {
    return problem(`should be ${/^[aeiou]/.test(schema.type) ? 'an' : 'a'} ${schema.type}, not ${show(value)}`);
  }

  const problems = [];
  const add = (message) => problems.push({ path, message });

  if (typeof value === 'number') {
    if (value < schema.minimum) add(`should be ${schema.minimum} or more, not ${value}`);
    if (value > schema.maximum) add(`should be ${schema.maximum} or less, not ${value}`);
  }
  if (typeof value === 'string') {
    if (value.length < schema.minLength) add('should not be empty');
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      add(`${show(value)} does not fit. ${schema.description.replace(/\.$/, '')}`);
    }
  }
  if (Array.isArray(value)) {
    if (value.length < schema.minItems) add(`should have at least ${schema.minItems} item(s)`);
    if (value.length > schema.maxItems) add(`should have at most ${schema.maxItems} item(s)`);
    if (schema.items) {
      value.forEach((item, i) => problems.push(...validate(item, schema.items, root, `${path}[${i}]`)));
    }
  } else if (typeOf(value) === 'object') {
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) add(`is missing "${key}"`);
    }
    for (const [key, item] of Object.entries(value)) {
      const known = schema.properties && Object.hasOwn(schema.properties, key);
      if (known) {
        problems.push(...validate(item, schema.properties[key], root, join(path, key)));
      } else if (schema.additionalProperties === false) {
        add(`has an unknown field "${key}"`);
      } else if (typeof schema.additionalProperties === 'object') {
        problems.push(...validate(item, schema.additionalProperties, root, join(path, key)));
      }
    }
  }
  return problems;
}
