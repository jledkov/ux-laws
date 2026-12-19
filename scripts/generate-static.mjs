import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.json' with { type: 'json' };
import laws from '../src/data/laws.json' with { type: 'json' };
import situations from '../src/data/situations.json' with { type: 'json' };
import './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const siteUrl = site.url.replace(/\/$/, '');
const lastmod = new Date().toISOString().slice(0, 10);

const required = [
  'og-cover.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'favicon-32x32.png',
  'favicon.ico',
];
for (const file of required) {
  if (!fs.existsSync(path.join(publicDir, file))) {
    console.error(`missing owner asset ${file}`);
    process.exit(1);
  }
}

const paths = [
  ['/en', '/ru'],
  ['/en/situations', '/ru/situations'],
  ['/en/quiz', '/ru/quiz'],
  ...laws.map((law) => [`/en/law/${law.slug}`, `/ru/law/${law.slug}`]),
  ...situations.map((item) => [`/en/situations/${item.id}`, `/ru/situations/${item.id}`]),
];

const urls = paths.map(([en, ru]) => `  <url>
    <loc>${siteUrl}${en}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}${en}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${siteUrl}${ru}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${en}"/>
  </url>
  <url>
    <loc>${siteUrl}${ru}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}${en}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${siteUrl}${ru}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${en}"/>
  </url>`).join('\n');

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`);

fs.writeFileSync(path.join(publicDir, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`);

console.log('static assets: owner icons, og-cover, sitemap');
