export function GET({ site }) {
  const base = site?.toString().replace(/\/$/, '') ?? '';
  // En entornos de prueba (NOINDEX=true) se bloquea todo el sitio.
  const body =
    process.env.NOINDEX === 'true'
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
