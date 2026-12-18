import PocketBase from 'pocketbase';

/** URL de PocketBase usada por el servidor de Astro. */
export function pbUrl() {
  return (process.env.PB_URL ?? import.meta.env.PB_URL ?? 'http://127.0.0.1:8090').replace(/\/$/, '');
}

/** URL pública desde la que el navegador descarga imágenes y archivos. */
export function pbPublicUrl() {
  return (process.env.PB_PUBLIC_URL ?? import.meta.env.PB_PUBLIC_URL ?? pbUrl()).replace(/\/$/, '');
}

export function createPb() {
  const pb = new PocketBase(pbUrl());
  pb.autoCancellation(false);
  return pb;
}

/**
 * URL de un archivo de un registro.
 * @param {any} record
 * @param {string} field
 * @param {string} [thumb] p. ej. '800x0' (debe estar declarado en el campo)
 */
export function fileUrl(record, field, thumb) {
  const filename = record?.[field];
  if (!filename) return null;
  const base = `${pbPublicUrl()}/api/files/${record.collectionId}/${record.id}/${encodeURIComponent(filename)}`;
  return thumb ? `${base}?thumb=${thumb}` : base;
}
