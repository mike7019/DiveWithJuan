// Descarga una copia completa del contenido del CMS a tu computadora,
// en un formato abierto que no depende de PocketBase:
//
//   backups/AAAA-MM-DD_HH-MM/
//     esquema.json            -> definición de colecciones de PocketBase
//     <coleccion>.json        -> todos los registros (texto legible)
//     archivos/<coleccion>/<id>/<archivo>   -> imágenes, PDFs y videos
//
//   npm run backup
//
// Para restaurar en otro PocketBase: importa esquema.json desde el panel
// (Settings > Import collections) y vuelve a crear los registros con los JSON.
// También puedes usar los backups .zip nativos de PocketBase (Settings > Backups).
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { collections } from '../src/cms/schema.js';
import { connectSuperuser, logStep } from './lib/pb-admin.mjs';

async function main() {
  const pb = await connectSuperuser();
  const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
  const dir = path.resolve('backups', stamp);
  await mkdir(dir, { recursive: true });

  const allCollections = await pb.collections.getFullList();
  const ours = allCollections.filter((c) => !c.system);
  await writeFile(path.join(dir, 'esquema.json'), JSON.stringify(ours, null, 2));
  logStep(`Esquema: ${ours.length} colecciones`);

  const names = [...collections.map((c) => c.name)];
  let fileCount = 0;
  for (const name of names) {
    const records = await pb.collection(name).getFullList({ batch: 500 });
    await writeFile(path.join(dir, `${name}.json`), JSON.stringify(records, null, 2));

    const fileFields = ours.find((c) => c.name === name)?.fields.filter((f) => f.type === 'file').map((f) => f.name) ?? [];
    for (const rec of records) {
      for (const field of fileFields) {
        const value = rec[field];
        const files = Array.isArray(value) ? value : value ? [value] : [];
        for (const filename of files) {
          const url = pb.files.getURL(rec, filename);
          const res = await fetch(url);
          if (!res.ok) {
            console.warn(`  ⚠ No se pudo descargar ${url} (${res.status})`);
            continue;
          }
          const target = path.join(dir, 'archivos', name, rec.id);
          await mkdir(target, { recursive: true });
          await writeFile(path.join(target, filename), Buffer.from(await res.arrayBuffer()));
          fileCount++;
        }
      }
    }
    logStep(`${name}: ${records.length} registros`);
  }
  console.log(`✔ Backup completo en ${dir} (${fileCount} archivos).`);
}

main().catch((err) => {
  console.error('✖ Error:', err?.response ?? err);
  process.exit(1);
});
