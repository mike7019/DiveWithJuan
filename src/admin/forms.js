// Convierte entre los campos del esquema (src/cms/schema.js), los formularios HTML del panel
// y los datos que se envían a PocketBase.
import { expandField } from '../cms/schema.js';

export const PACKAGE_FIELDS = [
  { name: 'nombre_es', label: 'Nombre (ES)' },
  { name: 'nombre_en', label: 'Nombre (EN)' },
  { name: 'precio', label: 'Precio' },
  { name: 'precio_por_inmersion', label: 'Precio por inmersión' },
  { name: 'inmersiones', label: 'N.º de inmersiones' },
  { name: 'descripcion_es', label: 'Descripción (ES)', long: true },
  { name: 'descripcion_en', label: 'Descripción (EN)', long: true },
];

/** Campos tal como se muestran en el formulario (los i18n ya expandidos). */
export function formFields(collection) {
  return collection.fields.flatMap(expandField);
}

/** Valor que se muestra en un input a partir del registro. */
export function inputValue(field, record) {
  const v = record?.[field.name];
  if (v === undefined || v === null) {
    return field.default !== undefined && !record?.id ? field.default : '';
  }
  // PocketBase guarda los números vacíos como 0
  if (field.zeroIsEmpty && v === 0) return '';
  if (field.type === 'list') return Array.isArray(v) ? v.join('\n') : '';
  if (field.type === 'date') return typeof v === 'string' ? v.slice(0, 10) : '';
  return v;
}

const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * Lee el formulario enviado y devuelve los datos para PocketBase.
 * @returns {{ data: Record<string, any>, errors: Record<string, string> }}
 */
export function parseForm(collection, form) {
  const data = {};
  const errors = {};

  for (const field of formFields(collection)) {
    const name = field.name;
    switch (field.type) {
      case 'bool':
        data[name] = form.get(name) === 'on';
        break;
      case 'number': {
        const raw = str(form.get(name));
        if (raw === '') {
          data[name] = null;
        } else if (Number.isNaN(Number(raw))) {
          errors[name] = 'Debe ser un número';
        } else {
          const n = Number(raw);
          if (field.min != null && n < field.min) errors[name] = `Mínimo ${field.min}`;
          if (field.max != null && n > field.max) errors[name] = `Máximo ${field.max}`;
          data[name] = n;
        }
        break;
      }
      case 'date': {
        const raw = str(form.get(name));
        data[name] = raw ? `${raw} 12:00:00.000Z` : '';
        break;
      }
      case 'list':
        data[name] = str(form.get(name))
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        break;
      case 'packages':
        data[name] = parsePackages(form, name);
        break;
      case 'file': {
        const file = form.get(name);
        if (file && typeof file === 'object' && file.size > 0) {
          data[name] = file;
        } else if (form.get(`${name}__remove`) === 'on') {
          data[name] = null;
        }
        break;
      }
      default:
        data[name] = str(form.get(name));
    }

    const value = data[name];
    if (field.required && field.type !== 'file' && (value === '' || value === null || value === undefined)) {
      errors[name] = 'Este campo es obligatorio';
    }
    if (field.pattern && typeof value === 'string' && value && !new RegExp(field.pattern).test(value)) {
      errors[name] = 'Formato no válido';
    }
  }
  return { data, errors };
}

function parsePackages(form, name) {
  const rows = new Map();
  for (const [key, value] of form.entries()) {
    const m = key.match(new RegExp(`^${name}\\.(\\d+)\\.(\\w+)$`));
    if (!m) continue;
    const [, idx, prop] = m;
    if (!rows.has(idx)) rows.set(idx, {});
    rows.get(idx)[prop] = str(value);
  }
  return [...rows.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, row]) => row)
    .filter((row) => Object.values(row).some(Boolean))
    .map((row) => ({
      ...Object.fromEntries(PACKAGE_FIELDS.map((f) => [f.name, row[f.name] ?? ''])),
      inmersiones: row.inmersiones === '' || Number.isNaN(Number(row.inmersiones)) ? row.inmersiones ?? '' : Number(row.inmersiones),
    }));
}

/** Traduce los errores de validación de PocketBase a mensajes por campo. */
export function pbErrors(err) {
  const out = {};
  const data = err?.response?.data ?? {};
  for (const [field, info] of Object.entries(data)) {
    const code = info?.code ?? '';
    out[field] = code === 'validation_not_unique' ? 'Ya existe otro registro con este valor' : info?.message ?? 'Valor no válido';
  }
  return out;
}
