/** Devuelve solo los textos cuya clave empieza con alguno de los prefijos (para no enviar todo al navegador). */
export function pickTexts(dict, ...prefixes) {
  return Object.fromEntries(Object.entries(dict).filter(([k]) => prefixes.some((p) => k.startsWith(p))));
}
