import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.json' with { type: 'json' };
import laws from '../src/data/laws.json' with { type: 'json' };
import situations from '../src/data/situations.json' with { type: 'json' };
import './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const fontDir = path.join(root, 'vendor/fonts');
const fonts = ['Inter-Regular.ttf', 'Inter-SemiBold.ttf', 'Inter-Bold.ttf'].map((file) => path.join(fontDir, file));
const siteUrl = site.url.replace(/\/$/, '');

const fontOptions = {
  fontFiles: fonts,
  loadSystemFonts: false,
  defaultFontFamily: 'Inter',
  sansSerifFamily: 'Inter',
};

function raster(svg, width) {
  const resvg = new Resvg(svg, {
    font: fontOptions,
    fitTo: width ? { mode: 'width', value: width } : undefined,
    background: 'rgba(0,0,0,0)',
  });
  return resvg.render().asPng();
}

function xml(value) {
  return String(value).replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
}

function wrap(text, max) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

function card({ kicker, title, lines, foot }) {
  const titleLines = wrap(title, 22).slice(0, 3);
  const body = wrap(lines, 46).slice(0, 2);
  const titleSvg = titleLines.map((line, index) =>
    `<text x="80" y="${210 + index * 78}" font-family="Inter" font-weight="700" font-size="68" fill="#16150f">${xml(line)}</text>`,
  ).join('');
  const bodySvg = body.map((line, index) =>
    `<text x="80" y="${470 + index * 40}" font-family="Inter" font-weight="400" font-size="30" fill="#6e6c62">${xml(line)}</text>`,
  ).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f4f3ee"/>
  <rect width="28" height="630" fill="#e12d1b"/>
  <text x="80" y="96" font-family="Inter" font-weight="700" font-size="24" letter-spacing="4" fill="#bf2615">${xml(kicker)}</text>
  ${titleSvg}
  ${bodySvg}
  <text x="80" y="582" font-family="Inter" font-weight="600" font-size="26" fill="#16150f">${xml(foot)}</text>
</svg>`;
}

function writePng(file, svg, width) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, raster(svg, width));
}

const host = siteUrl.replace(/^https?:\/\//, '');
const ogDir = path.join(publicDir, 'og');
fs.rmSync(ogDir, { recursive: true, force: true });
fs.mkdirSync(ogDir, { recursive: true });

writePng(path.join(ogDir, 'home.png'), card({
  kicker: 'UX CHEATER',
  title: 'Win design reviews with UX laws',
  lines: 'Выигрывай дизайн-ревью с UX-законами',
  foot: host,
}));

for (const law of laws) {
  writePng(path.join(ogDir, `${law.slug}.png`), card({
    kicker: 'UX CHEATER',
    title: law.name.en,
    lines: `${law.name.ru}. ${law.summary.en}`,
    foot: host,
  }));
}

const anyIcon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#f4f3ee"/>
  <rect width="92" height="512" fill="#e12d1b"/>
  <circle cx="312" cy="256" r="108" fill="none" stroke="#16150f" stroke-width="22"/>
  <circle cx="312" cy="256" r="26" fill="#e12d1b"/>
</svg>`;

const maskable = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#e12d1b"/>
  <circle cx="256" cy="256" r="118" fill="none" stroke="#000000" stroke-width="26"/>
  <circle cx="256" cy="256" r="30" fill="#000000"/>
</svg>`;

writePng(path.join(publicDir, 'icon-512.png'), anyIcon, 512);
writePng(path.join(publicDir, 'icon-192.png'), anyIcon, 192);
writePng(path.join(publicDir, 'icon-maskable-512.png'), maskable, 512);
writePng(path.join(publicDir, 'apple-touch-icon.png'), anyIcon, 180);

const paths = [
  ['/en', '/ru'],
  ['/en/situations', '/ru/situations'],
  ['/en/quiz', '/ru/quiz'],
  ...laws.map((law) => [`/en/law/${law.slug}`, `/ru/law/${law.slug}`]),
  ...situations.map((item) => [`/en/situations/${item.id}`, `/ru/situations/${item.id}`]),
];


const urls = paths.map(([en, ru]) => `  <url>
    <loc>${siteUrl}${en}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}${en}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${siteUrl}${ru}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${en}"/>
  </url>
  <url>
    <loc>${siteUrl}${ru}</loc>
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

console.log(`static assets: ${laws.length + 1} og images, icons, sitemap`);
