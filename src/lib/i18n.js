export const DEFAULT_LANG = 'en';
export const SUPPORTED = ['en', 'es'];

/** Ruta pública en el idioma indicado. El inglés no lleva prefijo (como el sitio original). */
export function localePath(lang, path = '/') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === DEFAULT_LANG) return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** Enlaces a la misma página en cada idioma (para el selector y hreflang). */
export function alternates(path) {
  return Object.fromEntries(SUPPORTED.map((l) => [l, localePath(l, path)]));
}
