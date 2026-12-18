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
  security: {
    checkOrigin: true,
    // En Hostinger la app corre detrás de un proxy: estas reglas permiten confiar en
    // X-Forwarded-Host / X-Forwarded-Proto solo para nuestros dominios. Sin esto Astro ve
    // la dirección interna y rechaza (403) los formularios del panel /admin.
    allowedDomains: [
      { hostname: 'socialdivingclub.com', protocol: 'https' },
      { hostname: '**.socialdivingclub.com', protocol: 'https' },
    ],
  },
  // Las sesiones de Astro no se usan (la sesión vive en la cookie de PocketBase).
  session: false,
  devToolbar: { enabled: false },
});
