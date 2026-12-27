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
const image = '/og-cover.png';
const imageAlt = {
  en: 'UX Cheater cover with a crossed-out line above the headline Win design reviews with UX laws.',
  ru: 'Обложка UX Cheater: зачёркнутая строка и заголовок Win design reviews with UX laws.',
};

const homeIntro = {
  en: 'UX Cheater is a cheat sheet for product designers. It lists ten UX laws by author, pairs common interface situations with a phrase you can say in a design review, and ends with an eight-question quiz. The app works in English and Russian, stays in the browser, and keeps working offline after the first visit.',
  ru: 'UX Cheater — шпаргалка для продуктовых дизайнеров. В ней десять UX-законов, сгруппированных по автору, частые ситуации с фразой для дизайн-ревью и квиз из восьми вопросов. Приложение работает на английском и русском, хранит данные в браузере и открывается офлайн после первого визита.',
};

function seo({ title, description, route, lang, robots = 'index, follow, max-image-preview:large' }) {
  if (title.length > 60) throw new Error(`title too long (${title.length}): ${title}`);
  if (description.length < 120 || description.length > 160) {
    throw new Error(`description length ${description.length}: ${description}`);
  }
  const url = `${siteUrl}${route}`;
  const en = route.replace(/^\/(en|ru)/, '/en');
  const ru = route.replace(/^\/(en|ru)/, '/ru');
  const imageUrl = `${siteUrl}${image}`;
  const locale = lang === 'ru' ? 'ru_RU' : 'en_US';
  const altLocale = lang === 'ru' ? 'en_US' : 'ru_RU';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${siteUrl}/#app`,
    name,
    url: `${siteUrl}/`,
    description,
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern browser with JavaScript',
    inLanguage: lang,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    image: imageUrl,
    author: { '@id': 'https://ivanledkov.com/#person' },
    publisher: { '@id': 'https://ivanledkov.com/#person' },
  };
  return `<!--SEO-->
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="robots" content="${robots}" />
    <meta name="author" content="Ivan Ledkov" />
    <link rel="author" href="https://ivanledkov.com/" />
    <meta name="theme-color" content="#E12D1B" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="${escapeHtml(name)}" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <link rel="alternate" hreflang="en" href="${siteUrl}${en}" />
    <link rel="alternate" hreflang="ru" href="${siteUrl}${ru}" />
    <link rel="alternate" hreflang="x-default" href="${siteUrl}${en}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(name)}" />
    <meta property="og:locale" content="${locale}" />
    <meta property="og:locale:alternate" content="${altLocale}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(imageAlt[lang])}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt[lang])}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <!--/SEO-->`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[char]));
}

function fitDescription(text, lang) {
  const tail = lang === 'ru'
    ? ' Откройте закон и скопируйте фразу для дизайн-ревью в UX Cheater.'
    : ' Open the law and copy a phrase for the design review in UX Cheater.';
  let value = text.trim();
  if (!/[.!?…]$/.test(value)) value += '.';
  if (value.length < 120) value = `${value}${tail}`;
  if (value.length > 160) value = `${value.slice(0, 157).trim()}…`;
  return value;
}

const pages = [
  ['/en', {
    title: 'UX Cheater — win design reviews with UX laws',
    description: 'UX Cheater helps designers win design reviews with ten UX laws, a phrase to say in review, and a short quiz in English or Russian.',
    route: '/en',
    lang: 'en',
    heading: 'UX Cheater',
    intro: homeIntro.en,
  }],
  ['/ru', {
    title: 'UX Cheater — шпаргалка по UX-законам',
    description: 'UX Cheater — шпаргалка для дизайнеров: десять UX-законов, фраза для ревью и короткий квиз. Английский и русский, работает без сети.',
    route: '/ru',
    lang: 'ru',
    heading: 'UX Cheater',
    intro: homeIntro.ru,
  }],
  ['/en/situations', {
    title: 'UX Cheater — situations and review phrases',
    description: 'UX Cheater lists common interface situations and the UX law behind each one, with a phrase you can say in a design review.',
    route: '/en/situations',
    lang: 'en',
    heading: 'Situations',
    intro: 'Situations in UX Cheater name the problem in front of you and point to the UX law that explains it. Open a situation to read a phrase for the review and the law itself. The list is grouped by law and written in English.',
  }],
  ['/ru/situations', {
    title: 'UX Cheater — ситуации и фразы для ревью',
    description: 'UX Cheater собирает частые ситуации в интерфейсе и UX-закон за каждой из них, вместе с фразой, которую можно сказать на ревью.',
    route: '/ru/situations',
    lang: 'ru',
    heading: 'Ситуации',
    intro: 'Ситуации в UX Cheater называют проблему на экране и ведут к UX-закону, который её объясняет. Откройте ситуацию, чтобы прочитать фразу для ревью и сам закон. Список сгруппирован по законам и написан по-русски.',
  }],
  ['/en/quiz', {
    title: 'UX Cheater — quiz on ten UX laws',
    description: 'The UX Cheater quiz asks eight questions about UX laws and ends on a red result card you can download or share. Answers stay in the browser.',
    route: '/en/quiz',
    lang: 'en',
    heading: 'Quiz',
    intro: 'The UX Cheater quiz asks eight questions about the laws in the cheat sheet. Each question describes a design situation, and you choose the law that fits. At the end a red card shows the score and the app name, ready to download or share.',
  }],
  ['/ru/quiz', {
    title: 'UX Cheater — квиз по десяти UX-законам',
    description: 'Квиз UX Cheater задаёт восемь вопросов про UX-законы и заканчивается красной карточкой результата, которую можно скачать или отправить.',
    route: '/ru/quiz',
    lang: 'ru',
    heading: 'Квиз',
    intro: 'Квиз UX Cheater задаёт восемь вопросов про законы из шпаргалки. Каждый вопрос описывает ситуацию в дизайне, а вы выбираете подходящий закон. В конце красная карточка показывает счёт и название приложения — её можно скачать или отправить.',
  }],
  ['/en/settings', {
    title: 'UX Cheater — language, theme, and version',
    description: 'UX Cheater settings change the language and the theme and show the app version. Answers stay in the browser. Page views are counted.',
    route: '/en/settings',
    lang: 'en',
    heading: 'Settings',
    intro: 'Settings in UX Cheater change the language and the light or dark theme and show the app version. The about block says who built the app and that answers stay in the browser.',
    robots: 'noindex, follow',
  }],
  ['/ru/settings', {
    title: 'UX Cheater — язык, тема и версия',
    description: 'В настройках UX Cheater можно сменить язык и тему и посмотреть версию приложения. Ответы остаются в браузере. Просмотры страниц считаются.',
    route: '/ru/settings',
    lang: 'ru',
    heading: 'Настройки',
    intro: 'В настройках UX Cheater можно сменить язык и светлую или тёмную тему и посмотреть версию приложения. Блок «О приложении» говорит, кто его собрал и что ответы остаются в браузере.',
    robots: 'noindex, follow',
  }],
];

for (const law of laws) {
  pages.push([`/en/law/${law.slug}`, {
    title: `UX Cheater — ${law.name.en}`,
    description: fitDescription(`${law.name.en}: ${law.summary.en}`, 'en'),
    route: `/en/law/${law.slug}`,
    lang: 'en',
    heading: law.name.en,
    intro: `${law.name.en}, by ${law.author.en}. ${law.summary.en} ${law.details.en}`,
  }]);
  pages.push([`/ru/law/${law.slug}`, {
    title: `UX Cheater — ${law.name.ru}`,
    description: fitDescription(`${law.name.ru}: ${law.summary.ru}`, 'ru'),
    route: `/ru/law/${law.slug}`,
    lang: 'ru',
    heading: law.name.ru,
    intro: `${law.name.ru}, ${law.author.ru}. ${law.summary.ru} ${law.details.ru}`,
  }]);
}

for (const situation of situations) {
  const law = laws.find((item) => item.slug === situation.law);
  pages.push([`/en/situations/${situation.id}`, {
    title: situation.id === 'simplify-cut'
      ? 'UX Cheater — dropping a needed setting'
      : `UX Cheater — ${situation.text.en}`,
    description: fitDescription(`${situation.text.en}. ${law ? law.summary.en : ''}`, 'en'),
    route: `/en/situations/${situation.id}`,
    lang: 'en',
    heading: situation.text.en,
    intro: `${situation.text.en}. This situation points to ${law ? law.name.en : 'a UX law'} in UX Cheater. Open the page to copy a phrase for the design review and read the law.`,
  }]);
  pages.push([`/ru/situations/${situation.id}`, {
    title: `UX Cheater — ${situation.text.ru}`,
    description: fitDescription(`${situation.text.ru}. ${law ? law.summary.ru : ''}`, 'ru'),
    route: `/ru/situations/${situation.id}`,
    lang: 'ru',
    heading: situation.text.ru,
    intro: `${situation.text.ru}. Эта ситуация ведёт к закону ${law ? law.name.ru : 'UX'} в UX Cheater. На странице можно скопировать фразу для ревью и открыть закон.`,
  }]);
}

for (const [route, meta] of pages) {
  const file = route === '/en'
    ? path.join(dist, 'index.html')
    : path.join(dist, ...route.split('/').filter(Boolean), 'index.html');
  let html = template.replace(/<!--SEO-->[\s\S]*?<!--\/SEO-->/, seo(meta));
  html = html.replace('<html lang="en"', `<html lang="${meta.lang}"`);
  html = html.replace(
    /<div id="app">[\s\S]*?<\/div>/,
    `<div id="app"><main><h1>${escapeHtml(meta.heading)}</h1><p>${escapeHtml(meta.intro)}</p></main></div>`,
  );
  const noscript = meta.lang === 'ru'
    ? `UX Cheater нужен JavaScript. ${meta.intro}`
    : `UX Cheater needs JavaScript. ${meta.intro}`;
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><p class="noscript">${escapeHtml(noscript)}</p></noscript>`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, 'en', 'index.html'));
console.log(`prerendered ${pages.length} routes`);
