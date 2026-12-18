// Utilidades compartidas por los scripts de mantenimiento (setup, seed, backup).
// Se conectan a PocketBase como superusuario usando variables de entorno:
//   PB_URL, PB_SUPERUSER_EMAIL, PB_SUPERUSER_PASSWORD
import PocketBase from 'pocketbase';

export async function connectSuperuser() {
  const url = process.env.PB_URL;
  const email = process.env.PB_SUPERUSER_EMAIL;
  const password = process.env.PB_SUPERUSER_PASSWORD;
  if (!url || !email || !password) {
    console.error('Faltan variables: PB_URL, PB_SUPERUSER_EMAIL y PB_SUPERUSER_PASSWORD (ver .env.example).');
    process.exit(1);
  }
  const pb = new PocketBase(url);
  pb.autoCancellation(false);
  await pb.collection('_superusers').authWithPassword(email, password);
  return pb;
}

export function logStep(msg) {
  console.log(`• ${msg}`);
}
