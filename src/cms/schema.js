// Fuente única de verdad del CMS.
// De aquí salen las colecciones de PocketBase (scripts/pb-setup.mjs)
// y los formularios del panel /admin. Si agregas un campo aquí,
// corre `npm run pb:setup` y aparecerá en el panel automáticamente.
//
// Tipos de campo:
//   text, textarea, number, bool, date, url, email, select, relation, file
//   i18n       -> crea <name>_es y <name>_en (texto); opción `long` para párrafos
//   list_i18n  -> crea <name>_es y <name>_en (JSON: lista de textos, una línea por elemento)
//   packages   -> JSON con la lista de paquetes (nombre, precio, inmersiones, descripción)

export const EDITOR_RULE = '@request.auth.collectionName = "editores"';

export const collections = [
  {
    name: 'configuracion',
    label: 'Configuración general',
    icon: 'settings',
    description: 'Logo, contacto, redes, imágenes de portada, formularios médicos y SEO.',
    singleton: true,
    sections: [
      { id: 'identidad', title: 'Identidad', description: 'Nombre, logotipos e ícono de la pestaña del navegador.', fields: ['nombre_sitio', 'favicon', 'logo', 'logo_claro', 'ocultar_nombre'] },
      { id: 'contacto', title: 'Contacto y redes', description: 'Datos que aparecen en el pie de página, el botón de WhatsApp y la ficha de Google.', fields: ['instructor_nombre', 'whatsapp', 'telefono_visible', 'email', 'ubicacion', 'facebook_url', 'instagram_url'] },
      { id: 'imagenes', title: 'Imágenes del sitio', description: 'Video de portada y fondos de cada sección.', fields: ['hero_video', 'hero_imagen', 'features_fondo', 'sobre_mi_foto', 'cozumel_fondo', 'faq_imagen'] },
      { id: 'documentos', title: 'Formularios médicos', description: 'PDF que se enlaza en los requisitos de los cursos.', fields: ['formulario_medico_en', 'formulario_medico_es'] },
      { id: 'seo', title: 'Buscadores (SEO)', description: 'Cómo aparece la página de inicio en Google y al compartirla.', fields: ['seo_titulo', 'seo_descripcion'] },
      { id: 'emailjs', title: 'Formulario de contacto', description: 'Credenciales de EmailJS para enviar los mensajes del formulario.', fields: ['emailjs_service', 'emailjs_template', 'emailjs_public_key'] },
    ],
    publicRead: true,
    fields: [
      { type: 'text', name: 'nombre_sitio', label: 'Nombre del sitio', required: true },
      { type: 'file', name: 'logo', label: 'Logo', accept: 'image/*', help: 'Se muestra en la barra de navegación. Mejor PNG con fondo transparente.' },
      { type: 'file', name: 'logo_claro', label: 'Logo claro (opcional)', accept: 'image/*', help: 'Versión blanca del logo para cuando el menú está sobre la portada oscura. Si lo dejas vacío se usa el logo normal.' },
      { type: 'bool', name: 'ocultar_nombre', label: 'Ocultar el nombre del sitio junto al logo', help: 'Actívalo si tu logo ya incluye el nombre.' },
      { type: 'file', name: 'favicon', label: 'Favicon (ícono de la pestaña)', accept: 'image/*,.ico' },
      { type: 'text', name: 'instructor_nombre', label: 'Nombre del instructor' },
      { type: 'text', name: 'whatsapp', label: 'WhatsApp (formato internacional, solo números)', help: 'Ejemplo: 5219842772929', pattern: '^[0-9]*$' },
      { type: 'text', name: 'telefono_visible', label: 'Teléfono (como se muestra en el sitio)' },
      { type: 'email', name: 'email', label: 'Email de contacto' },
      { type: 'text', name: 'ubicacion', label: 'Ubicación' },
      { type: 'url', name: 'facebook_url', label: 'Facebook (URL)' },
      { type: 'url', name: 'instagram_url', label: 'Instagram (URL)' },
      { type: 'file', name: 'hero_video', label: 'Video de portada (MP4)', accept: 'video/mp4', maxSize: 209715200, help: 'Recomendado: menos de 15 MB para que cargue rápido.' },
      { type: 'file', name: 'hero_imagen', label: 'Imagen de portada (respaldo y móviles)', accept: 'image/*' },
      { type: 'file', name: 'features_fondo', label: 'Fondo de la sección de bienvenida (debajo de la portada)', accept: 'image/*' },
      { type: 'file', name: 'sobre_mi_foto', label: 'Foto de la sección "Sobre mí"', accept: 'image/*' },
      { type: 'file', name: 'cozumel_fondo', label: 'Fondo de la sección "¿Por qué Cozumel?"', accept: 'image/*' },
      { type: 'file', name: 'faq_imagen', label: 'Imagen de la página de preguntas frecuentes', accept: 'image/*' },
      { type: 'file', name: 'formulario_medico_en', label: 'Formulario médico (inglés, PDF)', accept: 'application/pdf' },
      { type: 'file', name: 'formulario_medico_es', label: 'Formulario médico (español, PDF)', accept: 'application/pdf' },
      { type: 'i18n', name: 'seo_titulo', label: 'Título SEO de la página de inicio' },
      { type: 'i18n', name: 'seo_descripcion', label: 'Descripción SEO de la página de inicio', long: true },
      { type: 'text', name: 'emailjs_service', label: 'EmailJS: Service ID', help: 'Para el formulario de contacto.' },
      { type: 'text', name: 'emailjs_template', label: 'EmailJS: Template ID' },
      { type: 'text', name: 'emailjs_public_key', label: 'EmailJS: Public Key' },
    ],
  },
  {
    name: 'categorias',
    label: 'Categorías',
    icon: 'folder',
    description: 'Grupos del menú «Servicios».',
    sections: [
      { title: 'Contenido', fields: ['nombre'] },
      { title: 'Publicación', aside: true, fields: ['visible', 'slug', 'orden'] },
    ],
    publicRead: 'visible',
    sort: 'orden',
    listColumns: ['nombre_es', 'slug', 'orden', 'visible'],
    fields: [
      { type: 'i18n', name: 'nombre', label: 'Nombre', required: true },
      { type: 'text', name: 'slug', label: 'Identificador (slug)', required: true, unique: true, pattern: '^[a-z0-9-]+$', help: 'Solo minúsculas, números y guiones.' },
      { type: 'number', name: 'orden', label: 'Orden', default: 1 },
      { type: 'bool', name: 'visible', label: 'Visible en el sitio', default: true },
    ],
  },
  {
    name: 'productos',
    label: 'Cursos y actividades',
    icon: 'waves',
    description: 'Cursos de buceo y actividades: textos, precios, imágenes y paquetes.',
    sections: [
      { title: 'Publicación', aside: true, fields: ['visible', 'en_inicio', 'tipo', 'categoria', 'slug', 'orden'] },
      { title: 'Contenido', description: 'Textos de la tarjeta y de la página de detalle.', fields: ['titulo', 'menu', 'resumen', 'boton', 'descripcion', 'detalle'] },
      { title: 'Precio y duración', fields: ['precio', 'duracion'] },
      { title: 'Imágenes', description: 'El encuadre mueve la foto hacia arriba o hacia abajo dentro del recorte.', fields: ['imagen', 'foco_imagen', 'imagen_portada', 'foco_portada'] },
      { title: 'Detalles', description: 'Listas de la página de detalle: un elemento por línea.', fields: ['destacados', 'requisitos', 'incluye', 'formulario_medico'] },
      { title: 'Paquetes', description: 'Opciones con precio propio (por ejemplo, paquetes de inmersiones).', fields: ['paquetes'] },
    ],
    publicRead: 'visible',
    sort: 'orden',
    listColumns: ['titulo_es', 'tipo', 'categoria', 'orden', 'visible'],
    fields: [
      { type: 'select', name: 'tipo', label: 'Tipo', values: ['curso', 'actividad'], required: true },
      { type: 'relation', name: 'categoria', label: 'Categoría', collection: 'categorias', display: 'nombre_es', required: true },
      { type: 'text', name: 'slug', label: 'Identificador en la URL (slug)', required: true, unique: true, pattern: '^[a-z0-9-]+$', help: 'Aparece en la dirección: /course/<slug>' },
      { type: 'number', name: 'orden', label: 'Orden', default: 1 },
      { type: 'bool', name: 'visible', label: 'Publicado', default: true },
      { type: 'bool', name: 'en_inicio', label: 'Mostrar tarjeta en la página de inicio', default: true },
      { type: 'i18n', name: 'titulo', label: 'Título', required: true },
      { type: 'i18n', name: 'menu', label: 'Nombre en el menú', help: 'Si lo dejas vacío se usa el título.' },
      { type: 'i18n', name: 'resumen', label: 'Resumen (frente de la tarjeta)', long: true },
      { type: 'i18n', name: 'boton', label: 'Texto del botón de la tarjeta' },
      { type: 'i18n', name: 'descripcion', label: 'Descripción (reverso de la tarjeta y portada)', long: true },
      { type: 'i18n', name: 'detalle', label: 'Descripción detallada ("Acerca de esta experiencia")', long: true },
      { type: 'i18n', name: 'duracion', label: 'Duración' },
      { type: 'i18n', name: 'precio', label: 'Precio' },
      { type: 'file', name: 'imagen', label: 'Imagen de la tarjeta', accept: 'image/*' },
      { type: 'number', name: 'foco_imagen', label: 'Encuadre vertical de la tarjeta (%)', help: '1 = arriba, 50 = centro, 100 = abajo. Vacío = centro.', min: 1, max: 100, zeroIsEmpty: true },
      { type: 'file', name: 'imagen_portada', label: 'Imagen de portada de la página de detalle', accept: 'image/*', help: 'Si la dejas vacía se usa la imagen de la tarjeta.' },
      { type: 'number', name: 'foco_portada', label: 'Encuadre vertical de la portada (%)', help: '1 = arriba, 50 = centro, 100 = abajo. Vacío = centro.', min: 1, max: 100, zeroIsEmpty: true },
      { type: 'list_i18n', name: 'destacados', label: 'Aspectos destacados' },
      { type: 'list_i18n', name: 'requisitos', label: 'Requisitos' },
      { type: 'list_i18n', name: 'incluye', label: 'Qué incluye' },
      { type: 'bool', name: 'formulario_medico', label: 'Mostrar enlace al formulario médico en requisitos', default: false },
      { type: 'packages', name: 'paquetes', label: 'Paquetes (opcional)' },
    ],
  },
  {
    name: 'galeria',
    label: 'Galería',
    icon: 'image',
    description: 'Fotos de la galería.',
    listView: 'grid',
    sections: [
      { title: 'Imagen', fields: ['imagen', 'alt'] },
      { title: 'Publicación', aside: true, fields: ['visible', 'orden'] },
    ],
    publicRead: 'visible',
    sort: 'orden',
    listColumns: ['imagen', 'alt_es', 'orden', 'visible'],
    fields: [
      { type: 'file', name: 'imagen', label: 'Imagen', accept: 'image/*', required: true },
      { type: 'i18n', name: 'alt', label: 'Descripción de la imagen (accesibilidad y SEO)' },
      { type: 'number', name: 'orden', label: 'Orden', default: 1 },
      { type: 'bool', name: 'visible', label: 'Visible', default: true },
    ],
  },
  {
    name: 'resenas',
    label: 'Reseñas de clientes',
    icon: 'star',
    description: 'Opiniones de clientes.',
    sections: [
      { title: 'Reseña', fields: ['nombre', 'pais', 'estrellas', 'fecha', 'texto'] },
      { title: 'Publicación', aside: true, fields: ['visible', 'orden'] },
    ],
    publicRead: 'visible',
    sort: 'orden',
    listColumns: ['nombre', 'pais', 'estrellas', 'visible'],
    fields: [
      { type: 'text', name: 'nombre', label: 'Nombre', required: true },
      { type: 'text', name: 'pais', label: 'País' },
      { type: 'number', name: 'estrellas', label: 'Estrellas (1 a 5)', min: 1, max: 5, default: 5 },
      { type: 'date', name: 'fecha', label: 'Fecha' },
      { type: 'i18n', name: 'texto', label: 'Reseña', long: true, required: true },
      { type: 'number', name: 'orden', label: 'Orden', default: 1 },
      { type: 'bool', name: 'visible', label: 'Visible', default: true },
    ],
  },
  {
    name: 'faqs',
    label: 'Preguntas frecuentes',
    icon: 'help',
    description: 'Página de preguntas frecuentes.',
    sections: [
      { title: 'Contenido', fields: ['pregunta', 'respuesta'] },
      { title: 'Publicación', aside: true, fields: ['visible', 'orden'] },
    ],
    publicRead: 'visible',
    sort: 'orden',
    listColumns: ['pregunta_es', 'orden', 'visible'],
    fields: [
      { type: 'i18n', name: 'pregunta', label: 'Pregunta', required: true },
      { type: 'i18n', name: 'respuesta', label: 'Respuesta', long: true, required: true },
      { type: 'number', name: 'orden', label: 'Orden', default: 1 },
      { type: 'bool', name: 'visible', label: 'Visible', default: true },
    ],
  },
  {
    name: 'textos',
    label: 'Textos del sitio',
    icon: 'type',
    description: 'Títulos, botones y párrafos de todas las secciones.',
    publicRead: true,
    custom: true, // se edita en /admin/textos (todos a la vez, agrupados)
    sort: 'orden',
    fields: [
      { type: 'text', name: 'clave', label: 'Clave', required: true, unique: true },
      { type: 'text', name: 'grupo', label: 'Grupo' },
      { type: 'text', name: 'etiqueta', label: 'Etiqueta' },
      { type: 'textarea', name: 'en', label: 'Inglés' },
      { type: 'textarea', name: 'es', label: 'Español' },
      { type: 'bool', name: 'largo', label: 'Texto largo' },
      { type: 'number', name: 'orden', label: 'Orden' },
    ],
  },
];

export const LANGS = ['es', 'en'];

/** Expande los campos i18n/list_i18n a los nombres reales de la base de datos. */
export function expandField(field) {
  if (field.type === 'i18n') {
    return LANGS.map((lang) => ({
      ...field,
      type: field.long ? 'textarea' : 'text',
      name: `${field.name}_${lang}`,
      label: `${field.label} (${lang.toUpperCase()})`,
      lang,
      base: field.name,
    }));
  }
  if (field.type === 'list_i18n') {
    return LANGS.map((lang) => ({
      ...field,
      type: 'list',
      name: `${field.name}_${lang}`,
      label: `${field.label} (${lang.toUpperCase()})`,
      lang,
      base: field.name,
    }));
  }
  return [field];
}

export function getCollection(name) {
  return collections.find((c) => c.name === name);
}

/**
 * Secciones del formulario de una colección. Los campos que no estén en ninguna
 * sección se agregan al final en "Otros datos", así nunca queda un campo sin mostrar.
 */
export function formSections(collection) {
  const sections = (collection.sections ?? [{ title: 'Datos', fields: collection.fields.map((f) => f.name) }]).map((s, i) => ({
    id: s.id ?? `s${i}`,
    ...s,
    fields: s.fields.map((n) => collection.fields.find((f) => f.name === n)).filter(Boolean),
  }));
  const used = new Set(sections.flatMap((s) => s.fields.map((f) => f.name)));
  const rest = collection.fields.filter((f) => !used.has(f.name));
  if (rest.length) sections.push({ id: 'otros', title: 'Otros datos', fields: rest });
  return sections;
}

export function editableCollections() {
  return collections.filter((c) => !c.custom);
}
