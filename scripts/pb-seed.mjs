// Carga el contenido original del sitio (seed/translations.js + seed/media)
// en PocketBase. Se corre UNA vez después de `npm run pb:setup`.
// Es seguro repetirlo: no duplica registros ni pisa ediciones hechas en el panel
// (solo completa lo que falte).
//
//   npm run pb:seed
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { translations as T } from '../seed/translations.js';
import { connectSuperuser, logStep } from './lib/pb-admin.mjs';

const MEDIA = path.resolve('seed/media');
const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};

async function fileFrom(rel) {
  const full = path.join(MEDIA, rel);
  if (!existsSync(full)) {
    console.warn(`  ⚠ No se encontró ${rel}, se omite.`);
    return null;
  }
  const buf = await readFile(full);
  const ext = path.extname(full).toLowerCase();
  const safeName = path.basename(full).replace(/\s+/g, '-');
  return new File([buf], safeName, { type: MIME[ext] ?? 'application/octet-stream' });
}

/** Sube archivos solo a los campos que estén vacíos. */
async function attachFiles(pb, collection, record, files) {
  const data = {};
  for (const [field, rel] of Object.entries(files)) {
    if (!rel || record[field]) continue;
    const file = await fileFrom(rel);
    if (file) data[field] = file;
  }
  if (Object.keys(data).length) {
    await pb.collection(collection).update(record.id, data);
  }
}

const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const both = (p) => ({ en: get(T.en, p) ?? '', es: get(T.es, p) ?? '' });

// ---------- Textos del sitio ----------
// [clave, grupo, etiqueta, valor({en, es}), largo]
const TEXTOS = [
  ['nav.home', 'Menú', 'Inicio', both('nav.home')],
  ['nav.services', 'Menú', 'Servicios', both('nav.services')],
  ['nav.reviews', 'Menú', 'Reseñas', both('nav.reviews')],
  ['nav.contact', 'Menú', 'Contacto', both('nav.contact')],
  ['nav.faqs', 'Menú', 'Preguntas frecuentes', both('nav.faqs')],

  ['hero.title', 'Portada', 'Título', both('hero.title')],
  ['hero.subtitle', 'Portada', 'Subtítulo', both('hero.subtitle')],
  ['hero.cta', 'Portada', 'Botón', both('hero.cta')],

  ['features.mainTitle', 'Bienvenida', 'Título principal', both('features.mainTitle'), true],
  ...[1, 2, 3, 4].flatMap((n) => [
    [`features.feature${n}.title`, 'Bienvenida', `Bloque ${n}: título`, both(`features.feature${n}.title`)],
    [`features.feature${n}.description`, 'Bienvenida', `Bloque ${n}: texto`, both(`features.feature${n}.description`), true],
  ]),

  ['courses.title', 'Cursos (inicio)', 'Título de la sección', both('courses.title')],
  ['courses.subtitle', 'Cursos (inicio)', 'Subtítulo', both('courses.subtitle')],
  ['courses.moreInfo', 'Cursos (inicio)', 'Botón "Más información"', { en: 'More Information', es: 'Más Información' }],

  ['detail.bookNow', 'Página de detalle', 'Botón de reserva', both('courses.bookNow')],
  ['detail.about', 'Página de detalle', 'Título "Acerca de"', { en: 'About This Experience', es: 'Acerca de Esta Experiencia' }],
  ['detail.packages', 'Página de detalle', 'Título de paquetes', { en: 'Available Packages', es: 'Paquetes Disponibles' }],
  ['detail.perDive', 'Página de detalle', 'Texto "por inmersión"', { en: 'per dive', es: 'por inmersión' }],
  ['detail.dives', 'Página de detalle', 'Texto "Inmersiones"', { en: 'Dives', es: 'Inmersiones' }],
  ['detail.highlights', 'Página de detalle', 'Título "Aspectos destacados"', { en: 'Highlights', es: 'Aspectos Destacados' }],
  ['detail.requirements', 'Página de detalle', 'Título "Requisitos"', { en: 'Requirements', es: 'Requisitos' }],
  ['detail.medicalIntro', 'Página de detalle', 'Texto antes del formulario médico', { en: "Read it to see if you're fit for dive:", es: 'Verifica si eres apto:' }],
  ['detail.medicalLink', 'Página de detalle', 'Enlace al formulario médico', { en: 'medical form', es: 'formulario médico' }],
  ['detail.includes', 'Página de detalle', 'Título "Qué incluye"', { en: "What's Included", es: 'Qué Incluye' }],
  ['detail.perPerson', 'Página de detalle', 'Texto "por persona"', { en: 'per person', es: 'por persona' }],
  ['detail.duration', 'Página de detalle', 'Título "Duración"', { en: 'Duration', es: 'Duración' }],
  ['detail.note', 'Página de detalle', 'Nota bajo el botón de reserva', { en: 'Contact us via WhatsApp to confirm availability', es: 'Contáctanos por WhatsApp para confirmar disponibilidad' }],
  ['detail.helpTitle', 'Página de detalle', 'Título de ayuda', { en: 'Need Help?', es: '¿Necesitas Ayuda?' }],
  ['detail.helpText', 'Página de detalle', 'Texto de ayuda', { en: "Have questions? Contact us and we'll be happy to help you plan your diving adventure.", es: '¿Tienes preguntas? Contáctanos y estaremos felices de ayudarte a planear tu aventura de buceo.' }, true],
  ['detail.notFound', 'Página de detalle', 'Página no encontrada', { en: 'Course not found', es: 'Curso no encontrado' }],
  ['detail.backHome', 'Página de detalle', 'Botón volver al inicio', { en: 'Return Home', es: 'Volver al inicio' }],

  ['about.title', 'Sobre mí', 'Título', both('about.title')],
  ['about.description', 'Sobre mí', 'Texto', both('about.description'), true],

  ['whyCozumel.title', '¿Por qué Cozumel?', 'Título', both('whyCozumel.title')],
  ['whyCozumel.description', '¿Por qué Cozumel?', 'Texto', both('whyCozumel.description'), true],

  ['gallery.title', 'Galería', 'Título', both('gallery.title')],
  ['gallery.subtitle', 'Galería', 'Subtítulo', both('gallery.subtitle')],
  ['gallery.clickMe', 'Galería', 'Texto al pasar el mouse sobre una foto', { en: 'Click me', es: 'Click me' }],

  ['customerReviews.title', 'Reseñas', 'Título', both('customerReviews.title')],
  ['customerReviews.subtitle', 'Reseñas', 'Subtítulo', both('customerReviews.subtitle')],
  ['customerReviews.ctaTitle', 'Reseñas', 'Título de la invitación', both('customerReviews.ctaTitle')],
  ['customerReviews.ctaText', 'Reseñas', 'Texto de la invitación', both('customerReviews.ctaText'), true],
  ['customerReviews.ctaButton', 'Reseñas', 'Botón de la invitación', both('customerReviews.ctaButton')],

  ['contact.title', 'Contacto', 'Título', both('contact.title')],
  ['contact.name', 'Contacto', 'Campo nombre', both('contact.name')],
  ['contact.lastName', 'Contacto', 'Campo apellido', both('contact.lastName')],
  ['contact.email', 'Contacto', 'Campo email', both('contact.email')],
  ['contact.phone', 'Contacto', 'Campo teléfono', both('contact.phone')],
  ['contact.messagePlaceholder', 'Contacto', 'Campo mensaje', both('contact.messagePlaceholder')],
  ['contact.send', 'Contacto', 'Botón enviar', both('contact.send')],
  ['contact.sending', 'Contacto', 'Texto mientras se envía', { en: 'Sending...', es: 'Enviando...' }],
  ['contact.success', 'Contacto', 'Mensaje de éxito', { en: '✓ Message sent successfully!', es: '✓ ¡Mensaje enviado exitosamente!' }],
  ['contact.error', 'Contacto', 'Mensaje de error', { en: '✗ Error sending message. Please try again.', es: '✗ Error al enviar el mensaje. Por favor intenta de nuevo.' }],

  ['footer.menuTitle', 'Pie de página', 'Título "Menú"', { en: 'MENU', es: 'MENÚ' }],
  ['footer.search', 'Pie de página', 'Enlace "Buscar"', { en: 'Search', es: 'Buscar' }],
  ['footer.contact', 'Pie de página', 'Enlace "Contacto"', { en: 'Contact', es: 'Contacto' }],
  ['footer.reviews', 'Pie de página', 'Enlace "Reseñas"', { en: 'Reviews', es: 'Reseñas' }],
  ['footer.policiesTitle', 'Pie de página', 'Título "Políticas"', { en: 'POLICIES', es: 'POLÍTICAS' }],
  ['footer.privacy', 'Pie de página', 'Enlace privacidad', { en: 'Privacy Policies', es: 'Política de privacidad' }],
  ['footer.terms', 'Pie de página', 'Enlace términos', { en: 'Terms of Service', es: 'Términos del servicio' }],
  ['footer.cancellation', 'Pie de página', 'Enlace cancelaciones', { en: 'Cancellation Policy', es: 'Política de cancelación' }],
  ['footer.contactInfo', 'Pie de página', 'Enlace información de contacto', { en: 'Contact Information', es: 'Información de contacto' }],
  ['footer.copyright', 'Pie de página', 'Copyright', { en: '© 2025 - SOCIAL DIVING CLUB', es: '© 2025 - SOCIAL DIVING CLUB' }],

  ['whatsapp.general', 'WhatsApp', 'Mensaje del botón flotante', both('whatsapp.general'), true],
  ['whatsapp.booking', 'WhatsApp', 'Mensaje al reservar ({course} = nombre del curso)', both('whatsapp.booking'), true],

  ['faqPage.title', 'Preguntas frecuentes', 'Título', both('faqPage.title')],
  ['faqPage.subtitle', 'Preguntas frecuentes', 'Subtítulo', both('faqPage.subtitle')],
];

// ---------- Categorías y productos ----------
const CATEGORIAS = [
  { slug: 'cursos-de-buceo', nav: 'nav.diveCourses', orden: 1 },
  { slug: 'buceo-recreativo', nav: 'nav.recreationalDiving', orden: 2 },
  { slug: 'snorkel', nav: 'nav.snorkeling', orden: 3 },
];

const PRODUCTOS = [
  { slug: 'discovery', key: 'discovery', menu: 'nav.dsd', cat: 'cursos-de-buceo', tipo: 'curso', orden: 1, en_inicio: true, img: 'cursos/discover-scuba-diving.jpeg' },
  { slug: 'open-water', key: 'openWater', menu: 'nav.openWater', cat: 'cursos-de-buceo', tipo: 'curso', orden: 2, en_inicio: true, img: 'cursos/FOTO PARA OPEN WATER.jpg' },
  { slug: 'advanced', key: 'advancedOpenWater', menu: 'nav.advancedCourse', cat: 'cursos-de-buceo', tipo: 'curso', orden: 3, en_inicio: true, img: 'cursos/FOTO PARA AVANZADO.jpg' },
  { slug: 'fun-dive', key: 'funDive', menu: 'nav.funDive', cat: 'buceo-recreativo', tipo: 'actividad', orden: 4, en_inicio: true, img: 'cursos/FOTO PARA FUNDIVE.jpeg', foco_portada: 60 },
  { slug: 'rescue', key: 'rescueDiver', menu: 'nav.rescue', cat: 'cursos-de-buceo', tipo: 'curso', orden: 5, en_inicio: true, img: 'cursos/rescue diver.jpeg', foco_imagen: 40, foco_portada: 35 },
  { slug: 'refresher', key: 'refresherCourse', menu: 'nav.refresherCourse', cat: 'cursos-de-buceo', tipo: 'curso', orden: 6, en_inicio: true, img: 'cursos/reef-cave-diver.jpg' },
  { slug: 'dive-packages', key: 'divePackages', menu: 'nav.divePackages', cat: 'buceo-recreativo', tipo: 'actividad', orden: 7, en_inicio: false, img: 'cursos/imagen para dive packages.jpeg', foco_portada: 55 },
  { slug: 'snorkel-trips', key: 'snorkeling', menu: 'nav.snorkelTrips', cat: 'snorkel', tipo: 'actividad', orden: 8, en_inicio: false, img: 'cursos/imagen para snorkel.jpeg', foco_portada: 45 },
];

function productData(p, categoriaId) {
  const en = T.en.courses[p.key];
  const es = T.es.courses[p.key];
  const pair = (k) => ({ [`_en`]: en[k] ?? '', [`_es`]: es[k] ?? '' });
  const flat = (name, k) => {
    const v = pair(k);
    return { [`${name}_en`]: v._en, [`${name}_es`]: v._es };
  };
  const list = (name, k) => ({ [`${name}_en`]: en[k] ?? [], [`${name}_es`]: es[k] ?? [] });
  const paquetes = (en.packages ?? []).map((pk, i) => {
    const pe = es.packages?.[i] ?? {};
    return {
      nombre_en: pk.name, nombre_es: pe.name ?? pk.name,
      descripcion_en: pk.description, descripcion_es: pe.description ?? pk.description,
      precio: pk.price, precio_por_inmersion: pk.pricePerDive, inmersiones: pk.dives,
    };
  });
  return {
    tipo: p.tipo, categoria: categoriaId, slug: p.slug, orden: p.orden, visible: true, en_inicio: p.en_inicio,
    ...flat('titulo', 'title'),
    menu_en: get(T.en, p.menu) ?? '', menu_es: get(T.es, p.menu) ?? '',
    ...flat('resumen', 'shortDescription'),
    ...flat('boton', 'flipButtonText'),
    ...flat('descripcion', 'description'),
    ...flat('detalle', 'detailedDescription'),
    ...flat('duracion', 'duration'),
    ...flat('precio', 'price'),
    ...list('destacados', 'highlights'),
    ...list('requisitos', 'requirements'),
    ...list('incluye', 'includes'),
    formulario_medico: !!en.medicalForm,
    paquetes,
    foco_imagen: p.foco_imagen ?? null,
    foco_portada: p.foco_portada ?? null,
  };
}

const RESENAS = [
  { nombre: 'Kevin Galarcio', pais: 'Colombia', estrellas: 5, fecha: '2025-11-16 12:00:00.000Z', texto_en: 'Very professional, with the best energy and attitude throughout. An excellent experience!', texto_es: '¡Muy profesional, la mejor energía y actitud en todo. Excelente experiencia!' },
  { nombre: 'Julian Oti', pais: 'Argentina', estrellas: 5, fecha: '2025-12-13 12:00:00.000Z', texto_en: 'Juan is awesome. I was super nervous because it was my first time diving, but he was so patient and made me feel safe the whole time. If youre thinking about diving in Cozumel, go with him.', texto_es: 'Juan es increíble. La verdad iba súper nervioso porque era mi primera vez buceando, pero fue tan paciente y me hizo sentir seguro en todo momento. Increíble ver todo lo que hay debajo. Si estás pensando en bucear en Cozumel, ve con él.' },
  { nombre: 'Emma Laurent', pais: 'USA', estrellas: 5, fecha: '2025-10-21 12:00:00.000Z', texto_en: 'I had an unforgettable experience. Juan taught us a lot, was attentive the whole time, and showed us all kinds of fish, even nudibranchs. Highly recommended.!', texto_es: '¡Tuve una experiencia inolvidable. Juan nos enseñó muchísimo, estuvo atento todo el tiempo y nos mostró todo tipo de peces, incluso nudibranquios. Súper recomendable!' },
];

const GALERIA = [
  '10.jpeg', '11.jpeg', '12.jpeg', '13.jpeg', '14.jpeg', '2.jpeg', '3.jpeg', '4.jpeg', '5.jpeg', '6.jpeg', '7.jpeg', '8.jpeg', '9.jpeg',
  'WhatsApp Image 2026-01-25 at 8.55.44 PM.jpeg',
  'pexels-2157297739-34651171.jpg', 'pexels-chris-spain-1559126760-27758100.jpg', 'pexels-chris-spain-1559126760-27758117.jpg',
  'pexels-domingo-dias-260502921-12678039.jpg', 'pexels-harvey-clements-13141095-15288622.jpg', 'pexels-harvey-clements-13141095-15288627.jpg',
  'pexels-harvey-clements-13141095-15463396.jpg', 'pexels-james-lee-932763-4606063.jpg', 'pexels-james-lee-932763-4606064.jpg', 'pexels-mati-11481752.jpg',
];

async function upsertBy(pb, collection, field, value, data) {
  const col = pb.collection(collection);
  try {
    const existing = await col.getFirstListItem(pb.filter(`${field} = {:v}`, { v: value }));
    return { record: existing, created: false };
  } catch (err) {
    if (err.status !== 404) throw err;
    return { record: await col.create(data), created: true };
  }
}

async function seedConfig(pb) {
  const col = pb.collection('configuracion');
  const list = await col.getList(1, 1);
  let record = list.items[0];
  if (!record) {
    record = await col.create({
      nombre_sitio: 'Social Diving Club',
      instructor_nombre: 'Juan De San Benito',
      whatsapp: '5219842772929',
      telefono_visible: '+52 984 277 2929',
      email: 'socialdivingclubcozumel@gmail.com',
      ubicacion: 'Cozumel, Quintana Roo, México',
      facebook_url: 'https://facebook.com',
      instagram_url: 'https://instagram.com',
      seo_titulo_en: 'Social Diving Club Cozumel - SCUBA Diving Courses & Tours in Cozumel, Mexico',
      seo_titulo_es: 'Social Diving Club Cozumel - Cursos y tours de buceo en Cozumel, México',
      seo_descripcion_en: 'Professional scuba diving instruction, private diving tours, and underwater photography in Cozumel, Mexico. Expert dive guide Juan de San Benito offers Open Water, Advanced, Rescue Diver courses, snorkeling and fun dives in the world-renowned reefs of Cozumel.',
      seo_descripcion_es: 'Cursos de buceo, tours privados y snorkel en Cozumel, México. El instructor Juan de San Benito ofrece cursos Open Water, Avanzado y Rescate, fun dives y snorkel en los arrecifes de Cozumel.',
      emailjs_service: 'service_hrlpo4l',
      emailjs_template: 'template_dv3hys9',
      emailjs_public_key: 'JFL2czoF08w-b414Z',
      ocultar_nombre: true, // el logo horizontal ya incluye el nombre
    });
    logStep('Configuración general creada');
  }
  await attachFiles(pb, 'configuracion', record, {
    logo: 'sitio/logo-horizontal.png',
    logo_claro: 'sitio/logo-horizontal-claro.png',
    favicon: 'sitio/favicon.ico',
    hero_imagen: 'galeria/pexels-harvey-clements-13141095-15288622.jpg',
    features_fondo: 'cursos/fondo para discover mesoamerican reef.jpg',
    sobre_mi_foto: 'sitio/about me.jpeg',
    cozumel_fondo: 'sitio/Cozumel.jpg',
    faq_imagen: 'cursos/faqs.jpeg',
    formulario_medico_en: 'sitio/medical form.pdf',
    formulario_medico_es: 'sitio/certificado medico.pdf',
    hero_video: process.env.SEED_SKIP_VIDEO ? null : 'sitio/videos/juan-hero.mp4',
  });
}

async function seedTextos(pb) {
  let n = 0;
  for (const [i, [clave, grupo, etiqueta, val, largo]] of TEXTOS.entries()) {
    const { created } = await upsertBy(pb, 'textos', 'clave', clave, {
      clave, grupo, etiqueta, en: val.en, es: val.es, largo: !!largo, orden: i + 1,
    });
    if (created) n++;
  }
  logStep(`Textos: ${n} nuevos (${TEXTOS.length} en total)`);
}

async function seedCatalogo(pb) {
  const catIds = {};
  for (const c of CATEGORIAS) {
    const { record } = await upsertBy(pb, 'categorias', 'slug', c.slug, {
      slug: c.slug, orden: c.orden, visible: true,
      nombre_en: get(T.en, c.nav), nombre_es: get(T.es, c.nav),
    });
    catIds[c.slug] = record.id;
  }
  logStep(`Categorías: ${CATEGORIAS.length}`);

  for (const p of PRODUCTOS) {
    const { record } = await upsertBy(pb, 'productos', 'slug', p.slug, productData(p, catIds[p.cat]));
    await attachFiles(pb, 'productos', record, { imagen: p.img });
  }
  logStep(`Productos: ${PRODUCTOS.length}`);
}

async function seedIfEmpty(pb, collection, items, files = () => ({})) {
  const list = await pb.collection(collection).getList(1, 1);
  if (list.totalItems > 0) {
    logStep(`${collection}: ya tiene datos, se omite`);
    return;
  }
  for (const [i, item] of items.entries()) {
    // Estos registros no tienen campos JSON, así que se crean con sus archivos en una sola llamada.
    const data = { orden: i + 1, visible: true, ...item.data };
    for (const [field, rel] of Object.entries(files(item))) {
      const file = await fileFrom(rel);
      if (file) data[field] = file;
    }
    await pb.collection(collection).create(data);
  }
  logStep(`${collection}: ${items.length} registros`);
}

async function main() {
  const pb = await connectSuperuser();
  await seedConfig(pb);
  await seedTextos(pb);
  await seedCatalogo(pb);
  await seedIfEmpty(pb, 'resenas', RESENAS.map((data) => ({ data })));
  const faqsEn = T.en.faqPage.faqs;
  const faqsEs = T.es.faqPage.faqs;
  await seedIfEmpty(pb, 'faqs', faqsEn.map((f, i) => ({
    data: { pregunta_en: f.question, respuesta_en: f.answer, pregunta_es: faqsEs[i]?.question ?? '', respuesta_es: faqsEs[i]?.answer ?? '' },
  })));
  await seedIfEmpty(
    pb,
    'galeria',
    GALERIA.map((file, i) => ({
      file,
      data: {
        alt_en: `Scuba diving in Cozumel - underwater photography ${i + 1}`,
        alt_es: `Buceo en Cozumel - fotografía submarina ${i + 1}`,
      },
    })),
    (item) => ({ imagen: `galeria/${item.file}` }),
  );
  console.log('✔ Contenido cargado.');
}

main().catch((err) => {
  console.error('✖ Error:', err?.response ?? err);
  process.exit(1);
});
