import { SITE_NAME } from './site';
import { tx } from './i18n';
import { leavePage } from './lifecycle';
import { isTab, parsePath, pathFor, type Route } from './router';
import { getStoredLang, setStoredLang } from './storage';
import type { Lang } from './types';
import { homeTitle, viewHome } from './views/home';
import { lawTitle, viewLaw, viewMissing } from './views/law';
import { invalidateCards, quizTitle, viewQuiz } from './views/quiz';
import { settingsTitle, viewSettings } from './views/settings';
import { situationTitle, situationsTitle, viewSituation, viewSituations } from './views/situations';

type Gate = 'welcome' | 'language' | null;

let gate: Gate = null;

export function boot(): void {
  const parsed = parsePath(location.pathname);
  if (!parsed.lang) {
    const lang = getStoredLang() ?? detectLang();
    location.replace(pathFor(lang, parsed.route.name === 'notfound' ? { name: 'home' } : parsed.route) + location.hash);
    return;
  }
  if (!getStoredLang() && parsed.route.name === 'home') gate = 'welcome';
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
  document.documentElement.lang = lang;

  const app = document.getElementById('app');
  if (!app) return;
  app.replaceChildren();

  if (gate && parsed.route.name === 'home' && !getStoredLang()) {
    document.title = `${SITE_NAME}`;
    document.body.classList.add('is-poster');
    syncThemeColor(true);
    app.append(gate === 'welcome' ? welcomePoster(lang) : languagePoster());
    if (focus) app.querySelector('h1')?.focus();
    return;
  }

  gate = null;
  document.body.classList.remove('is-poster');
  syncThemeColor(false);
  document.title = pageTitle(lang, parsed.route);

  const skip = document.createElement('a');
  skip.className = 'ux-skip';
  skip.href = '#content';
  skip.textContent = tx('skip', lang);

  const shell = document.createElement('div');
  const screen = !isTab(parsed.route);
  shell.className = screen ? 'ds-app screen' : 'ds-app';

  if (screen) shell.append(backLink(lang, parsed.route));
  else shell.append(header(lang, parsed.route));

  const main = document.createElement('main');
  main.id = 'content';
  main.tabIndex = -1;

  if (parsed.route.name === 'home') viewHome(main, lang);
  else if (parsed.route.name === 'law') viewLaw(main, lang, parsed.route.slug);
  else if (parsed.route.name === 'situations') viewSituations(main, lang);
  else if (parsed.route.name === 'situation') viewSituation(main, lang, parsed.route.id);
  else if (parsed.route.name === 'quiz') viewQuiz(main, lang);
  else if (parsed.route.name === 'settings') viewSettings(main, lang);
  else viewMissing(main, lang);

  shell.append(main);
  if (isTab(parsed.route)) shell.append(settingsFoot(lang));
  app.append(skip, shell);

  if (focus) {
    const heading = main.querySelector('h1');
    if (heading instanceof HTMLElement) heading.focus();
  }
}

function welcomePoster(lang: Lang): HTMLElement {
  const poster = document.createElement('section');
  poster.className = 'ds-poster';
  const top = document.createElement('div');
  top.className = 'poster-top';
  const label = document.createElement('h1');
  label.className = 'ds-poster__label';
  label.tabIndex = -1;
  label.textContent = SITE_NAME;
  top.append(label);

  const body = document.createElement('div');
  body.className = 'ds-poster__body';
  const strong = document.createElement('p');
  strong.className = 'ds-poster__strong';
  strong.textContent = tx('welcome', lang);
  body.append(strong);

  const bottom = document.createElement('div');
  bottom.className = 'ds-poster__bottom';
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'ds-action ds-action--on-accent ds-arrow';
  next.textContent = tx('continue', lang);
  next.addEventListener('click', () => {
    gate = 'language';
    render(true);
  });
  bottom.append(next);
  poster.append(top, body, bottom);
  return poster;
}

function languagePoster(): HTMLElement {
  const poster = document.createElement('section');
  poster.className = 'ds-poster';
  const top = document.createElement('div');
  top.className = 'poster-top';
  const label = document.createElement('h1');
  label.className = 'ds-poster__label';
  label.tabIndex = -1;
  label.textContent = SITE_NAME;
  top.append(label);

  const body = document.createElement('div');
  body.className = 'ds-poster__body';
  const question = document.createElement('p');
  question.className = 'ds-poster__question';
  question.textContent = tx('languageQuestion', 'en');
  const note = document.createElement('p');
  note.className = 'ds-poster__note';
  note.textContent = tx('languageQuestion', 'ru');
  body.append(question, note);

  const bottom = document.createElement('div');
  bottom.className = 'ds-poster__bottom';
  bottom.append(languageChoice('en', 'English'), languageChoice('ru', 'Русский'));
  poster.append(top, body, bottom);
  return poster;
}

function languageChoice(target: Lang, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ds-poster__answer';
  button.lang = target;
  button.textContent = label;
  button.addEventListener('click', () => {
    setStoredLang(target);
    gate = null;
    const next = pathFor(target, { name: 'home' });
    if (next !== location.pathname) history.replaceState(null, '', next);
    render(true);
  });
  return button;
}

function pageTitle(lang: Lang, route: Route): string {
  if (route.name === 'home') return `${homeTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'situations') return `${situationsTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'situation') {
    return `${situationTitle(lang, route.id) ?? tx('notFoundTitle', lang)} · ${SITE_NAME}`;
  }
  if (route.name === 'quiz') return `${quizTitle(lang)} · ${SITE_NAME}`;
  if (route.name === 'settings') return `${settingsTitle(lang)} · ${SITE_NAME}`;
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
    navLink(lang, { name: 'home' }, tx('navLaws', lang), route),
    navLink(lang, { name: 'situations' }, tx('navSituations', lang), route),
    navLink(lang, { name: 'quiz' }, tx('navQuiz', lang), route),
  );
  return nav;
}

function navLink(lang: Lang, route: Route, label: string, current: Route): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = pathFor(lang, route);
  link.textContent = label;
  if (route.name === current.name) link.setAttribute('aria-current', 'true');
  return link;
}

function backLink(lang: Lang, route: Route): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'ds-action ds-arrow-start screen-back';
  link.textContent = tx('back', lang);
  if (route.name === 'law') link.href = pathFor(lang, { name: 'home' });
  else if (route.name === 'situation') link.href = pathFor(lang, { name: 'situations' });
  else link.href = pathFor(lang, { name: 'home' });
  return link;
}

function settingsFoot(lang: Lang): HTMLElement {
  const foot = document.createElement('div');
  foot.className = 'foot';
  const link = document.createElement('a');
  link.className = 'ds-textbutton';
  link.href = pathFor(lang, { name: 'settings' });
  link.textContent = tx('navSettings', lang);
  foot.append(link);
  return foot;
}

function syncThemeColor(poster: boolean): void {
  const meta = document.querySelector('meta[name="theme-color"]:not([media])')
    ?? document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  if (poster) {
    meta.setAttribute('content', '#e12d1b');
    return;
  }
  const theme = document.documentElement.dataset.theme;
  const dark = theme === 'dark' || (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  meta.setAttribute('content', dark ? '#121210' : '#f4f3ee');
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
