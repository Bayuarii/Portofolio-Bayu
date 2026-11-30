// Situs satu halaman, jadi sitemap cukup ditulis tangan tanpa integrasi tambahan.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site, url }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${new URL('/', site ?? url)}</loc></url>\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml' } },
  );
