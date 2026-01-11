export function validateSpec(spec, filename = '<unknown>') {
  if (!spec || typeof spec !== 'object') {
    throw new Error(`${filename}: spec must be an object`);
  }
  if (!spec.provider || typeof spec.provider !== 'string') {
    throw new Error(`${filename}: missing "provider" string field`);
  }
  if (!Array.isArray(spec.models)) {
    throw new Error(`${filename}: "models" must be an array`);
  }
  for (const model of spec.models) {
    if (!model.id) {
      throw new Error(`${filename}: every model needs an "id"`);
    }
  }
  return true;
}
