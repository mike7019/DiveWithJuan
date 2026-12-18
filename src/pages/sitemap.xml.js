import { getContent } from '../lib/content.js';
import { alternates } from '../lib/i18n.js';

export async function GET({ site }) {
  const base = site?.toString().replace(/\/$/, '') ?? '';
  const content = await getContent('en');
  const paths = ['/', '/faqs', ...content.products.map((p) => `/course/${p.slug}`)];
  const urls = paths.flatMap((path) => {
    const alts = alternates(path);
    const links = Object.entries(alts)
      .map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${base}${href}"/>`)
      .join('\n');
    return Object.values(alts).map((href) => `  <url>\n    <loc>${base}${href}</loc>\n${links}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
