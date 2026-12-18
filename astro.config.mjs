// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://socialdivingclub.com',
  // Todo se genera en el servidor: el contenido viene de PocketBase y
  // los cambios hechos en /admin se ven al instante.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  // Hostinger enruta /api y /_ hacia PocketBase cuando está en el mismo dominio,
  // así que los archivos de Astro se sirven desde /assets en lugar de /_astro.
  build: { assets: 'assets' },
  security: { checkOrigin: true },
  // Las sesiones de Astro no se usan (la sesión vive en la cookie de PocketBase).
  session: false,
  devToolbar: { enabled: false },
});
