import { tx } from '../i18n';
import { pathFor } from '../router';
import { APP_VERSION } from '../site';
import { getStoredTheme, setStoredLang, setStoredTheme, type ThemeChoice } from '../storage';
import type { Lang } from '../types';

export function settingsTitle(lang: Lang): string {
  return tx('navSettings', lang);
}

export function viewSettings(main: HTMLElement, lang: Lang): void {
  const h1 = document.createElement('h1');
  h1.className = 'ds-t-heading-l screen-title';
  h1.tabIndex = -1;
  h1.textContent = tx('navSettings', lang);

  const language = settingRow(tx('lang', lang), langToggle(lang));
  const theme = settingRow(tx('theme', lang), themeToggle(lang));
  const version = settingRow(tx('version', lang), versionValue());

  const about = document.createElement('div');
  about.className = 'about';
  const aboutLabel = document.createElement('div');
  aboutLabel.className = 'ds-t-label ds-muted';
  aboutLabel.textContent = tx('about', lang);
  const credit = document.createElement('p');
  credit.className = 'about-main';
  credit.textContent = tx('credit', lang);
  const privacy = document.createElement('p');
  privacy.className = 'about-main';
  privacy.textContent = tx('privacy', lang);
  const links = document.createElement('div');
  links.className = 'about-links';
  links.append(
    extLink('https://ledkov.design', 'ledkov.design'),
    extLink('https://github.com/jledkov/ux-laws', 'GitHub'),
  );
  about.append(aboutLabel, credit, privacy, links);

  main.append(h1, language, theme, version, about);
}

function settingRow(label: string, control: HTMLElement): HTMLElement {
  const row = document.createElement('div');
  row.className = 'ds-row';
  const name = document.createElement('span');
  name.className = 'ds-row__label';
  name.textContent = label;
  row.append(name, control);
  return row;
}

function langToggle(lang: Lang): HTMLElement {
  const group = document.createElement('span');
  group.className = 'ds-toggle';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', tx('lang', lang));
  group.append(langChoice('en', lang), langChoice('ru', lang));
  return group;
}

function langChoice(target: Lang, lang: Lang): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = pathFor(target, { name: 'settings' });
  link.lang = target;
  link.hreflang = target;
  link.dataset.switchLang = target;
  link.setAttribute('role', 'radio');
  link.setAttribute('aria-checked', target === lang ? 'true' : 'false');
  link.textContent = target === 'en' ? tx('english', lang) : tx('russian', lang);
  link.addEventListener('click', () => setStoredLang(target));
  return link;
}

function themeToggle(lang: Lang): HTMLElement {
  const group = document.createElement('span');
  group.className = 'ds-toggle';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', tx('theme', lang));
  const current = effectiveTheme();
  group.append(themeChoice('light', current, lang), themeChoice('dark', current, lang));
  return group;
}

function themeChoice(choice: ThemeChoice, current: ThemeChoice, lang: Lang): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('role', 'radio');
  button.setAttribute('aria-checked', choice === current ? 'true' : 'false');
  button.textContent = choice === 'light' ? tx('themeLight', lang) : tx('themeDark', lang);
  button.addEventListener('click', () => {
    applyTheme(choice);
    groupChecked(button);
  });
  return button;
}

function groupChecked(chosen: HTMLButtonElement): void {
  const group = chosen.parentElement;
  if (!group) return;
  group.querySelectorAll('[role="radio"]').forEach((node) => {
    node.setAttribute('aria-checked', node === chosen ? 'true' : 'false');
  });
}

function versionValue(): HTMLElement {
  const value = document.createElement('span');
  value.className = 'ds-tnum';
  value.textContent = `v${APP_VERSION}`;
  return value;
}

function extLink(href: string, label: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  return link;
}

export function effectiveTheme(): ThemeChoice {
  const stored = getStoredTheme();
  if (stored) return stored;
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: ThemeChoice): void {
  document.documentElement.dataset.theme = theme;
  setStoredTheme(theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#121210' : '#f4f3ee');
}
