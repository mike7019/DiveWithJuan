# Social Diving Club - Instrucciones para agentes de IA

Sitio Astro 7 (SSR, adaptador Node) con contenido en PocketBase y CMS propio en `/admin`. Lee `README.md` primero.

- El contenido NO está en el código: viene de PocketBase vía `src/lib/content.js` (con caché en memoria; `invalidateContent()` tras guardar).
- El esquema del CMS vive en `src/cms/schema.js`. Los formularios del panel y las colecciones de PocketBase se generan desde ahí (`npm run pb:setup`).
- Los campos bilingües son `<campo>_es` / `<campo>_en`. Los textos sueltos del sitio están en la colección `textos` (clave → es/en) y los componentes los reciben como `t['clave']`.
- Inglés sin prefijo de URL, español bajo `/es` (`src/lib/i18n.js`). Las rutas de `src/pages` son envoltorios finos de `src/views`.
- No uses rutas que empiecen con `/api` ni `/_`: en Hostinger las toma PocketBase. Los assets de Astro se sirven desde `/assets`.
- Nunca escribas credenciales en el código; usa variables de entorno (`.env.example`).
