
// Convierte los campos planos de Redis a un objeto.
const fieldsToObject = (fields: string[]): Record<string, string> => {
  const obj: Record<string, string> = {};
  for (let i = 0; i + 1 < fields.length; i += 2) {
    obj[fields[i]!] = fields[i + 1]!;
  }
  return obj;
};

export {fieldsToObject}