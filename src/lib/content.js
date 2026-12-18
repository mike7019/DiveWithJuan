// Lee todo el contenido público desde PocketBase y lo deja listo para las páginas.
// Se guarda en memoria unos segundos para que el sitio sea rápido y siga
// funcionando aunque PocketBase tarde en despertar o falle momentáneamente.
import { createPb, fileUrl } from './pb.js';
import { localePath } from './i18n.js';

const TTL_MS = 60_000;
let cache = null; // { raw, at }
let inflight = null;

async function fetchRaw() {
  const pb = createPb();
  const [config, textos, categorias, productos, galeria, resenas, faqs] = await Promise.all([
    pb.collection('configuracion').getList(1, 1).then((r) => r.items[0] ?? {}),
    pb.collection('textos').getFullList({ batch: 500 }),
    pb.collection('categorias').getFullList({ sort: 'orden,created', filter: 'visible = true' }),
    pb.collection('productos').getFullList({ sort: 'orden,created', filter: 'visible = true' }),
    pb.collection('galeria').getFullList({ sort: 'orden,created', filter: 'visible = true' }),
    pb.collection('resenas').getFullList({ sort: 'orden,created', filter: 'visible = true' }),
    pb.collection('faqs').getFullList({ sort: 'orden,created', filter: 'visible = true' }),
  ]);
  return { config, textos, categorias, productos, galeria, resenas, faqs };
}

async function getRaw() {
  const fresh = cache && Date.now() - cache.at < TTL_MS;
  if (fresh) return cache.raw;
  if (!inflight) {
    inflight = fetchRaw()
      .then((raw) => {
        cache = { raw, at: Date.now() };
        return raw;
      })
      .finally(() => {
        inflight = null;
      });
  }
  // Si ya hay una copia (aunque vieja), se usa mientras se actualiza.
  if (cache) {
    inflight.catch((err) => console.error('[content] No se pudo actualizar el contenido:', err?.message ?? err));
    return cache.raw;
  }
  return inflight;
}

/** Se llama después de guardar algo en /admin para que el cambio se vea al instante. */
export function invalidateContent() {
  cache = null;
}

const pick = (rec, field, lang) => rec?.[`${field}_${lang}`] || rec?.[`${field}_${lang === 'es' ? 'en' : 'es'}`] || '';
const pickList = (rec, field, lang) => {
  const v = rec?.[`${field}_${lang}`];
  return Array.isArray(v) ? v.filter(Boolean) : [];
};

function localizeProduct(p, lang, categoriasById) {
  return {
    id: p.id,
    slug: p.slug,
    tipo: p.tipo,
    categoria: categoriasById[p.categoria]?.slug ?? null,
    enInicio: !!p.en_inicio,
    title: pick(p, 'titulo', lang),
    menu: pick(p, 'menu', lang) || pick(p, 'titulo', lang),
    summary: pick(p, 'resumen', lang),
    button: pick(p, 'boton', lang),
    description: pick(p, 'descripcion', lang),
    detail: pick(p, 'detalle', lang),
    duration: pick(p, 'duracion', lang),
    price: pick(p, 'precio', lang),
    highlights: pickList(p, 'destacados', lang),
    requirements: pickList(p, 'requisitos', lang),
    includes: pickList(p, 'incluye', lang),
    medicalForm: !!p.formulario_medico,
    packages: (Array.isArray(p.paquetes) ? p.paquetes : []).map((pk) => ({
      name: pk[`nombre_${lang}`] || pk.nombre_en || pk.nombre_es || '',
      description: pk[`descripcion_${lang}`] || pk.descripcion_en || pk.descripcion_es || '',
      price: pk.precio ?? '',
      pricePerDive: pk.precio_por_inmersion ?? '',
      dives: pk.inmersiones ?? '',
    })),
    image: fileUrl(p, 'imagen', '800x0'),
    cover: fileUrl(p, 'imagen_portada', '1600x0') ?? fileUrl(p, 'imagen', '1600x0'),
    imageFocus: typeof p.foco_imagen === 'number' && p.foco_imagen > 0 ? p.foco_imagen : null,
    coverFocus: typeof p.foco_portada === 'number' && p.foco_portada > 0 ? p.foco_portada : null,
    href: localePath(lang, `/course/${p.slug}`),
  };
}

/** Todo el contenido del sitio en un idioma. */
export async function getContent(lang) {
  const raw = await getRaw();
  const c = raw.config;

  const dict = Object.fromEntries(raw.textos.map((t) => [t.clave, t[lang] || t.en || t.es || '']));
  const t = (key) => dict[key] ?? '';

  const categoriasById = Object.fromEntries(raw.categorias.map((cat) => [cat.id, cat]));
  const products = raw.productos
    .filter((p) => categoriasById[p.categoria])
    .map((p) => localizeProduct(p, lang, categoriasById));

  const categories = raw.categorias.map((cat) => ({
    slug: cat.slug,
    name: pick(cat, 'nombre', lang),
    products: products.filter((p) => p.categoria === cat.slug),
  }));

  return {
    lang,
    t,
    dict,
    config: {
      siteName: c.nombre_sitio || 'Social Diving Club',
      instructor: c.instructor_nombre || '',
      whatsapp: c.whatsapp || '',
      phone: c.telefono_visible || '',
      email: c.email || '',
      location: c.ubicacion || '',
      facebook: c.facebook_url || '',
      instagram: c.instagram_url || '',
      logo: fileUrl(c, 'logo', '0x200') ?? '/favicon.ico', // alto fijo, sin recortar el ancho
      logoLight: fileUrl(c, 'logo_claro', '0x200'),
      showName: !c.ocultar_nombre,
      favicon: fileUrl(c, 'favicon') ?? '/favicon.ico',
      heroVideo: fileUrl(c, 'hero_video'),
      heroImage: fileUrl(c, 'hero_imagen', '1600x0'),
      featuresBg: fileUrl(c, 'features_fondo', '1600x0'),
      aboutPhoto: fileUrl(c, 'sobre_mi_foto', '800x0'),
      cozumelBg: fileUrl(c, 'cozumel_fondo', '1600x0'),
      faqImage: fileUrl(c, 'faq_imagen', '1600x0'),
      medicalFormUrl: fileUrl(c, `formulario_medico_${lang}`) ?? fileUrl(c, 'formulario_medico_en'),
      seoTitle: pick(c, 'seo_titulo', lang),
      seoDescription: pick(c, 'seo_descripcion', lang),
      emailjs: { service: c.emailjs_service || '', template: c.emailjs_template || '', publicKey: c.emailjs_public_key || '' },
    },
    categories,
    products,
    homeProducts: products.filter((p) => p.enInicio),
    gallery: raw.galeria.map((g) => ({
      thumb: fileUrl(g, 'imagen', '800x0'),
      full: fileUrl(g, 'imagen', '1600x0'),
      alt: pick(g, 'alt', lang),
    })),
    reviews: raw.resenas.map((r) => ({
      id: r.id,
      name: r.nombre,
      country: r.pais,
      rating: Math.max(0, Math.min(5, Number(r.estrellas) || 0)),
      date: r.fecha || null,
      text: pick(r, 'texto', lang),
    })),
    faqs: raw.faqs.map((f) => ({ question: pick(f, 'pregunta', lang), answer: pick(f, 'respuesta', lang) })),
  };
}

export function whatsappLink(number, message) {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message ?? '')}`;
}
