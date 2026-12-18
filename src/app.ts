import { SITE_NAME } from './site';
import { tx } from './i18n';
import { leavePage } from './lifecycle';
import { parsePath, pathFor, type Route } from './router';
import { getStoredLang, setStoredLang, setStoredTheme, type ThemeChoice } from './storage';
import type { Lang } from './types';
import { homeTitle, viewHome } from './views/home';
import { lawTitle, viewLaw } from './views/law';
import { invalidateCards, quizTitle, viewQuiz } from './views/quiz';
import { situationsTitle, viewSituations } from './views/situations';

let activeLang: Lang = 'en';

export function boot(): void {
  const parsed = parsePath(location.pathname);
  if (!parsed.lang) {
    const lang = getStoredLang() ?? detectLang();
    setStoredLang(lang);
    location.replace(pathFor(lang, parsed.route.name === 'notfound' ? { name: 'home' } : parsed.route) + location.hash);
    return;
  }
  document.documentElement.setAttribute('data-accent', 'red');
  render(false);
  window.addEventListener('popstate', () => render(true));
  document.addEventListener('ux-laws:render', () => render(true));
  document.body.addEventListener('click', onClick);
}

function detectLang(): Lang {
  return (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

function render(focus: boolean): void {
  leavePage();
  invalidateCards();
  const parsed = parsePath(location.pathname);
  const lang = parsed.lang ?? 'en';
  activeLang = lang;
  document.documentElement.lang = lang;
  document.title = pageTitle(lang, parsed.route);

  const app = document.getElementById('app');
  if (!app) return;
  app.replaceChildren();

  const skip = document.createElement('a');
  skip.className = 'ux-skip';
  skip.href = '#content';
  skip.textContent = tx('skip', lang);

  const shell = document.createElement('div');
  shell.className = 'ds-app';
  shell.append(header(lang, parsed.route), tools(lang, parsed.route));

  const main = document.createElement('main');
  main.id = 'content';
  main.tabIndex = -1;

  if (parsed.route.name === 'home') viewHome(main, lang);
  else if (parsed.route.name === 'law') viewLaw(main, lang, parsed.route.slug);
  else if (parsed.route.name === 'situations') viewSituations(main, lang);
  else if (parsed.route.name === 'quiz') viewQuiz(main, lang);
  else viewNotFound(main, lang);

  shell.append(main, footer(lang));
  app.append(skip, shell);

  if (focus) {
    const heading = main.querySelector('h1');
    if (heading instanceof HTMLElement) heading.focus();
  }
}

function pageTitle(lang: Lang, route: Route): string {
  if (route.name === 'home') return `${homeTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'situations') return `${situationsTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'quiz') return `${quizTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'law') {
    return `${lawTitle(lang, route.slug) ?? tx('notFoundTitle', lang)} · ${SITE_NAME}`;
  }
  return `${tx('notFoundTitle', lang)} · ${SITE_NAME}`;
}

function header(lang: Lang, route: Route): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'ds-pivot';
  nav.setAttribute('aria-label', SITE_NAME);
  nav.append(
    navLink(lang, { name: 'home' }, SITE_NAME, route),
    navLink(lang, { name: 'situations' }, tx('navSituations', lang), route),
    navLink(lang, { name: 'quiz' }, tx('navQuiz', lang), route),
  );
  return nav;
}

function tools(lang: Lang, route: Route): HTMLElement {
  const row = document.createElement('div');
  row.className = 'ux-tools';

  const langs = document.createElement('div');
  langs.className = 'ds-toggle';
  langs.setAttribute('role', 'group');
  langs.setAttribute('aria-label', tx('lang', lang));
  langs.append(langLink('en', lang, route), langLink('ru', lang, route));

  const theme = document.createElement('button');
  theme.type = 'button';
  theme.className = 'ds-textbutton';
  theme.dataset.themeToggle = 'true';
  syncThemeButton(theme, lang);
  theme.addEventListener('click', () => {
    const next: ThemeChoice = effectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setStoredTheme(next);
    syncThemeButton(theme, activeLang);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#121210' : '#f4f3ee');
  });

  row.append(langs, theme);
  return row;
}

function navLink(lang: Lang, route: Route, label: string, current: Route): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = pathFor(lang, route);
  link.textContent = label;
  const on =
    route.name === current.name
    || (route.name === 'home' && current.name === 'law');
  if (on) link.setAttribute('aria-current', 'true');
  return link;
}

function langLink(target: Lang, lang: Lang, route: Route): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = pathFor(target, route.name === 'notfound' ? { name: 'home' } : route) + location.hash;
  link.lang = target;
  link.hreflang = target;
  link.dataset.switchLang = target;
  link.setAttribute('role', 'radio');
  link.setAttribute('aria-checked', target === lang ? 'true' : 'false');
  link.textContent = target.toUpperCase();
  return link;
}

function effectiveTheme(): ThemeChoice {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncThemeButton(button: HTMLButtonElement, lang: Lang): void {
  const dark = effectiveTheme() === 'dark';
  button.textContent = dark ? tx('themeLight', lang) : tx('themeDark', lang);
  button.setAttribute('aria-pressed', dark ? 'true' : 'false');
  button.setAttribute('aria-label', dark ? tx('themeToLight', lang) : tx('themeToDark', lang));
}

function footer(lang: Lang): HTMLElement {
  const node = document.createElement('footer');
  node.className = 'ux-foot';
  const companion = document.createElement('p');
  const designSpeak = document.createElement('a');
  designSpeak.className = 'ds-link';
  designSpeak.href = 'https://design-speak.ledkov.design/';
  designSpeak.textContent = 'Design Speak';
  companion.append(`${tx('footerCompanion', lang)} `, designSpeak);
  const credit = document.createElement('p');
  const author = document.createElement('a');
  author.className = 'ds-link';
  author.href = 'https://ledkov.design';
  author.textContent = 'Ivan Ledkov';
  credit.append(`${tx('madeBy', lang)} `, author, `. ${tx('footerPrivacy', lang)}`);
  node.append(companion, credit);
  return node;
}

function viewNotFound(main: HTMLElement, lang: Lang): void {
  const h1 = document.createElement('h1');
  h1.className = 'ds-t-heading-l ds-trim-end';
  h1.tabIndex = -1;
  h1.textContent = tx('notFoundTitle', lang);
  const p = document.createElement('p');
  p.className = 'ds-lead ds-lead--wide';
  p.textContent = tx('notFoundBody', lang);
  const link = document.createElement('a');
  link.className = 'ds-action ds-arrow';
  link.href = pathFor(lang, { name: 'home' });
  link.textContent = tx('back', lang);
  main.append(h1, p, link);
}

function onClick(event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = (event.target as Element | null)?.closest('a');
  if (!anchor) return;
  if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;
  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('mailto:') || href.startsWith('#')) return;
  let url: URL;
  try {
    url = new URL(href, location.origin);
  } catch {
    return;
  }
  if (url.origin !== location.origin) return;
  event.preventDefault();
  const picked = anchor.dataset.switchLang;
  if (picked === 'en' || picked === 'ru') setStoredLang(picked);
  const next = url.pathname + url.search + url.hash;
  if (next === location.pathname + location.search + location.hash) return;
  history.pushState(null, '', next);
  render(true);
}
