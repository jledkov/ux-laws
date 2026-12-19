import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.json' with { type: 'json' };
import laws from '../src/data/laws.json' with { type: 'json' };
import situations from '../src/data/situations.json' with { type: 'json' };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteUrl = site.url.replace(/\/$/, '');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const name = site.name;

function seo({ title, description, route, image, lang }) {
  const url = `${siteUrl}${route}`;
  const en = route.replace(/^\/(en|ru)/, '/en');
  const ru = route.replace(/^\/(en|ru)/, '/ru');
  const imageUrl = `${siteUrl}${image}`;
  const locale = lang === 'ru' ? 'ru_RU' : 'en_US';
  const altLocale = lang === 'ru' ? 'en_US' : 'ru_RU';
  return `<!--SEO-->
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="en" href="${siteUrl}${en}" />
    <link rel="alternate" hreflang="ru" href="${siteUrl}${ru}" />
    <link rel="alternate" hreflang="x-default" href="${siteUrl}${en}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(name)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(title)}" />
    <meta property="og:locale" content="${locale}" />
    <meta property="og:locale:alternate" content="${altLocale}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <!--/SEO-->`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[char]));
}

const homeEn = {
  title: `UX Laws · ${name}`,
  description: 'Ten laws, a phrase for the review, and a two-minute quiz. English and Russian.',
  image: '/og/home.png',
};
const homeRu = {
  title: `UX-законы · ${name}`,
  description: 'Десять законов, фраза для ревью и квиз на две минуты. English и русский.',
  image: '/og/home.png',
};
const situationsMeta = {
  en: {
    title: `Situations · ${name}`,
    description: 'Find the law by the situation in front of you, then copy a review phrase.',
  },
  ru: {
    title: `Ситуации · ${name}`,
    description: 'Найдите закон по ситуации перед вами и скопируйте фразу для ревью.',
  },
};
const quiz = {
  en: {
    title: `Quiz · ${name}`,
    description: 'Eight questions. Which UX law is this? A shareable result card at the end.',
  },
  ru: {
    title: `Квиз · ${name}`,
    description: 'Восемь вопросов. Какой UX-закон здесь? В конце — карточка результата.',
  },
};
const settings = {
  en: {
    title: `Settings · ${name}`,
    description: 'Language, theme, and app version. Answers stay in the browser.',
  },
  ru: {
    title: `Настройки · ${name}`,
    description: 'Язык, тема и версия приложения. Ответы остаются в браузере.',
  },
};

const pages = [
  ['/en', { ...homeEn, route: '/en', lang: 'en' }],
  ['/ru', { ...homeRu, route: '/ru', lang: 'ru' }],
  ['/en/situations', { ...situationsMeta.en, route: '/en/situations', image: '/og/home.png', lang: 'en' }],
  ['/ru/situations', { ...situationsMeta.ru, route: '/ru/situations', image: '/og/home.png', lang: 'ru' }],
  ['/en/quiz', { ...quiz.en, route: '/en/quiz', image: '/og/home.png', lang: 'en' }],
  ['/ru/quiz', { ...quiz.ru, route: '/ru/quiz', image: '/og/home.png', lang: 'ru' }],
  ['/en/settings', { ...settings.en, route: '/en/settings', image: '/og/home.png', lang: 'en' }],
  ['/ru/settings', { ...settings.ru, route: '/ru/settings', image: '/og/home.png', lang: 'ru' }],
];

for (const law of laws) {
  pages.push([`/en/law/${law.slug}`, {
    title: `${law.name.en} · ${name}`,
    description: law.summary.en,
    route: `/en/law/${law.slug}`,
    image: `/og/${law.slug}.png`,
    lang: 'en',
  }]);
  pages.push([`/ru/law/${law.slug}`, {
    title: `${law.name.ru} · ${name}`,
    description: law.summary.ru,
    route: `/ru/law/${law.slug}`,
    image: `/og/${law.slug}.png`,
    lang: 'ru',
  }]);
}

for (const situation of situations) {
  const law = laws.find((item) => item.slug === situation.law);
  pages.push([`/en/situations/${situation.id}`, {
    title: `${situation.text.en} · ${name}`,
    description: law ? law.summary.en : situation.text.en,
    route: `/en/situations/${situation.id}`,
    image: '/og/home.png',
    lang: 'en',
  }]);
  pages.push([`/ru/situations/${situation.id}`, {
    title: `${situation.text.ru} · ${name}`,
    description: law ? law.summary.ru : situation.text.ru,
    route: `/ru/situations/${situation.id}`,
    image: '/og/home.png',
    lang: 'ru',
  }]);
}

for (const [route, meta] of pages) {
  const file = route === '/en'
    ? path.join(dist, 'index.html')
    : path.join(dist, ...route.split('/').filter(Boolean), 'index.html');
  const html = template.replace(/<!--SEO-->[\s\S]*?<!--\/SEO-->/, seo(meta));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, 'en', 'index.html'));
console.log(`prerendered ${pages.length} routes`);
