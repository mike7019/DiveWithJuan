# Social Diving Club

Sitio bilingüe (inglés / español) de la escuela de buceo Social Diving Club en Cozumel, con un CMS propio en `/admin`.

- **Sitio:** [Astro 7](https://astro.build) con renderizado en servidor (adaptador Node) e islas de React para las partes interactivas.
- **Contenido:** [PocketBase](https://pocketbase.io) (base de datos, archivos y usuarios del panel).
- **URLs:** inglés sin prefijo (`/`, `/course/open-water`, `/faqs`) y español con `/es` (`/es`, `/es/course/open-water`, `/es/faqs`).

## Qué se edita desde `/admin`

| Sección | Contenido |
|---|---|
| Configuración general | Logo, favicon, WhatsApp, teléfono, email, redes, video e imágenes de portada, fondos, formularios médicos (PDF), SEO, EmailJS |
| Categorías | Grupos del menú "Servicios" |
| Cursos y actividades | Todo el producto: textos, precio, duración, imágenes, destacados, requisitos, qué incluye, paquetes |
| Galería | Fotos (permite subir varias a la vez) |
| Reseñas de clientes | Nombre, país, estrellas, fecha y texto |
| Preguntas frecuentes | Pregunta y respuesta |
| Textos del sitio | Títulos, botones y párrafos de todas las secciones |

Todos los textos se editan en ES y EN. Los cambios se ven en el sitio al guardar.

Los formularios del panel se generan desde **`src/cms/schema.js`**. Para agregar un campo: añádelo ahí, corre `npm run pb:setup` y úsalo en el componente que corresponda.

## Desarrollo local

Requisitos: Node 22.12 o superior y el binario de PocketBase en `bin/pocketbase/` (no se sube a git).

```bash
npm install
cp .env.example .env          # completa los valores
./bin/pocketbase/pocketbase superuser upsert <email> <contraseña> --dir ./pb_data
./bin/pocketbase/pocketbase serve --dir ./pb_data    # en otra terminal
npm run pb:setup              # crea las colecciones (y el editor si EDITOR_EMAIL/EDITOR_PASSWORD están en .env)
npm run pb:seed               # carga el contenido original desde seed/
npm run dev
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compila y corre el servidor de producción (`dist/server/entry.mjs`) |
| `npm run pb:setup` | Crea o actualiza las colecciones de PocketBase desde el esquema. No borra datos. Si `.env` tiene `EDITOR_EMAIL`/`EDITOR_PASSWORD`, crea ese usuario o **restablece su contraseña** (cierra sus sesiones abiertas). |
| `npm run pb:seed` | Carga el contenido de `seed/` (solo completa lo que falta; no pisa ediciones) |
| `npm run backup` | Descarga todo el contenido a `backups/<fecha>/` en JSON + archivos |

## Backups y portabilidad

- `npm run backup` guarda una copia legible que no depende de PocketBase.
- El panel nativo de PocketBase (`/_/`) también hace backups `.zip` completos (Settings → Backups), programables y con envío a almacenamiento S3.
- Los datos viven en SQLite, un formato abierto.

## Variables de entorno

| Variable | Uso |
|---|---|
| `PB_URL` | Dirección de PocketBase que usa el servidor |
| `PB_PUBLIC_URL` | (Opcional) dirección pública para imágenes y archivos, si difiere de `PB_URL` |
| `SITE_URL` | Dominio público (canonical, sitemap, hreflang) |
| `NOINDEX` | `true` solo en sitios de prueba (staging): bloquea la indexación en buscadores |
| `PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD` | Solo para los scripts; el sitio no las necesita |

## Estructura

```
src/
  cms/schema.js        Esquema del CMS (fuente única de verdad)
  lib/                 PocketBase, contenido con caché, idiomas
  middleware.js        Sesión y protección de /admin
  admin/               Motor de formularios y estilos del panel
  layouts/             SiteLayout (público) y AdminLayout (panel)
  views/               Páginas compartidas por ambos idiomas
  pages/               Rutas (/, /es, /course/[slug], /faqs, /admin/...)
  components/          Componentes React del sitio
scripts/               pb-setup, pb-seed, pb-backup
seed/                  Contenido original (solo para la carga inicial)
```

---
*Desarrollado para Social Diving Club Cozumel*
