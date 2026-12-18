// Crea o actualiza las colecciones de PocketBase a partir de src/cms/schema.js.
// Es seguro correrlo varias veces: nunca borra colecciones, campos ni datos.
//
//   npm run pb:setup
//
// Para crear (o cambiar la contraseña de) un usuario del panel /admin:
//   EDITOR_EMAIL=tu@correo.com EDITOR_PASSWORD='...' npm run pb:setup
import { collections, expandField, EDITOR_RULE } from '../src/cms/schema.js';
import { connectSuperuser, logStep } from './lib/pb-admin.mjs';

const IMAGE_THUMBS = ['400x0', '800x0', '1600x0', '100x100', '0x200'];
const DEFAULT_FILE_SIZE = 15 * 1024 * 1024; // 15 MB

function toPbField(field, idsByName) {
  const base = { name: field.name, hidden: false, presentable: false };
  switch (field.type) {
    case 'text':
      return { ...base, type: 'text', required: !!field.required, max: 2000, pattern: field.pattern ?? '' };
    case 'textarea':
      return { ...base, type: 'text', required: !!field.required, max: 20000 };
    case 'email':
      return { ...base, type: 'email', required: !!field.required };
    case 'url':
      return { ...base, type: 'url', required: !!field.required };
    case 'number':
      return { ...base, type: 'number', required: false, min: field.min ?? null, max: field.max ?? null, onlyInt: false };
    case 'bool':
      return { ...base, type: 'bool', required: false };
    case 'date':
      return { ...base, type: 'date', required: false };
    case 'select':
      return { ...base, type: 'select', required: !!field.required, values: field.values, maxSelect: 1 };
    case 'relation': {
      const collectionId = idsByName[field.collection];
      if (!collectionId) throw new Error(`La colección relacionada "${field.collection}" no existe todavía.`);
      return { ...base, type: 'relation', required: !!field.required, collectionId, maxSelect: 1, minSelect: 0, cascadeDelete: false };
    }
    case 'file': {
      const isImage = (field.accept ?? '').startsWith('image');
      return {
        ...base,
        type: 'file',
        required: !!field.required,
        maxSelect: 1,
        maxSize: field.maxSize ?? DEFAULT_FILE_SIZE,
        mimeTypes: [],
        thumbs: isImage ? IMAGE_THUMBS : [],
        protected: false,
      };
    }
    case 'list':
    case 'packages':
      return { ...base, type: 'json', required: false, maxSize: 200000 };
    default:
      throw new Error(`Tipo de campo desconocido: ${field.type}`);
  }
}

function rulesFor(col) {
  const read = col.publicRead === true ? '' : `visible = true || ${EDITOR_RULE}`;
  const fixed = col.singleton || col.custom; // configuración y textos: solo se editan, no se crean ni borran desde el panel
  return {
    listRule: read,
    viewRule: read,
    createRule: fixed ? null : EDITOR_RULE,
    updateRule: EDITOR_RULE,
    deleteRule: fixed ? null : EDITOR_RULE,
  };
}

async function ensureEditorsCollection(pb) {
  const rules = {
    listRule: 'id = @request.auth.id',
    viewRule: 'id = @request.auth.id',
    createRule: null,
    updateRule: 'id = @request.auth.id',
    deleteRule: null,
  };
  try {
    const existing = await pb.collections.getOne('editores');
    await pb.collections.update(existing.id, rules);
    logStep('Colección "editores" (usuarios del panel) ya existe');
  } catch (err) {
    if (err.status !== 404) throw err;
    await pb.collections.create({
      name: 'editores',
      type: 'auth',
      ...rules,
      fields: [{ name: 'nombre', type: 'text', required: false, max: 200 }],
    });
    logStep('Colección "editores" creada');
  }
}

async function upsertCollection(pb, col, idsByName) {
  const desired = col.fields.flatMap(expandField).map((f) => toPbField(f, idsByName));
  const indexes = col.fields
    .flatMap(expandField)
    .filter((f) => f.unique)
    .map((f) => `CREATE UNIQUE INDEX idx_${col.name}_${f.name} ON ${col.name} (${f.name})`);

  let existing = null;
  try {
    existing = await pb.collections.getOne(col.name);
  } catch (err) {
    if (err.status !== 404) throw err;
  }

  const autodates = [
    { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
    { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
  ];

  if (!existing) {
    const created = await pb.collections.create({
      name: col.name,
      type: 'base',
      ...rulesFor(col),
      fields: [...desired, ...autodates],
      indexes,
    });
    idsByName[col.name] = created.id;
    logStep(`Colección "${col.name}" creada (${desired.length} campos)`);
    return;
  }

  // Conserva los IDs de los campos existentes para no perder datos,
  // y mantiene cualquier campo que ya no esté en el esquema.
  const byName = new Map(existing.fields.map((f) => [f.name, f]));
  const desiredNames = new Set(desired.map((f) => f.name));
  const merged = [
    ...existing.fields.filter((f) => f.system || !desiredNames.has(f.name)),
    ...desired.map((f) => (byName.has(f.name) ? { ...f, id: byName.get(f.name).id } : f)),
  ];
  for (const auto of autodates) {
    if (!byName.has(auto.name)) merged.push(auto);
  }
  const kept = existing.fields.filter((f) => !f.system && !desiredNames.has(f.name) && f.type !== 'autodate');
  const mergedIndexes = Array.from(new Set([...(existing.indexes ?? []), ...indexes]));

  await pb.collections.update(existing.id, { ...rulesFor(col), fields: merged, indexes: mergedIndexes });
  idsByName[col.name] = existing.id;
  const added = desired.filter((f) => !byName.has(f.name)).length;
  logStep(`Colección "${col.name}" actualizada (${added} campos nuevos)`);
  if (kept.length) {
    console.warn(`  ⚠ Campos que ya no están en el esquema y se conservaron: ${kept.map((f) => f.name).join(', ')}`);
  }
}

async function ensureEditorUser(pb) {
  const email = process.env.EDITOR_EMAIL;
  const password = process.env.EDITOR_PASSWORD;
  if (!email || !password) return;
  if (password.length < 10) {
    console.error('EDITOR_PASSWORD debe tener al menos 10 caracteres.');
    process.exit(1);
  }
  const editors = pb.collection('editores');
  try {
    const user = await editors.getFirstListItem(pb.filter('email = {:email}', { email }));
    await editors.update(user.id, { password, passwordConfirm: password });
    logStep(`Contraseña actualizada para el editor ${email}`);
  } catch (err) {
    if (err.status !== 404) throw err;
    await editors.create({ email, password, passwordConfirm: password, verified: true, nombre: email.split('@')[0] });
    logStep(`Editor ${email} creado`);
  }
}

async function main() {
  const pb = await connectSuperuser();
  await ensureEditorsCollection(pb);

  const idsByName = {};
  const all = await pb.collections.getFullList();
  for (const c of all) idsByName[c.name] = c.id;

  for (const col of collections) {
    await upsertCollection(pb, col, idsByName);
  }
  await ensureEditorUser(pb);
  console.log('✔ Esquema listo.');
}

main().catch((err) => {
  console.error('✖ Error:', err?.response ?? err);
  process.exit(1);
});
