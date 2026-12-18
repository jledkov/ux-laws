import { laws, lawBySlug, lawNumber, situations } from '../content';
import { copyText } from '../copy';
import { tx } from '../i18n';
import { pathFor } from '../router';
import { matchSituation } from '../search';
import { toast } from '../toast';
import type { Lang } from '../types';

const POPULAR = ['small-button', 'menu-long', 'cart-position', 'no-feedback', 'same-buttons', 'no-progress'];

let query = '';

export function homeTitle(lang: Lang): string {
  return tx('heroTitle', lang);
}

export function viewHome(main: HTMLElement, lang: Lang): void {
  const hero = document.createElement('header');
  const h1 = document.createElement('h1');
  h1.className = 'ds-t-heading-xl ds-trim-end';
  h1.tabIndex = -1;
  h1.textContent = tx('heroTitle', lang);
  const sub = document.createElement('p');
  sub.className = 'ds-lead ds-lead--wide ux-mt-2';
  sub.textContent = tx('heroSub', lang);
  hero.append(h1, sub);

  const form = document.createElement('form');
  form.className = 'ds-group';
  form.setAttribute('role', 'search');
  form.addEventListener('submit', (event) => event.preventDefault());

  const label = document.createElement('label');
  label.className = 'ds-t-label';
  label.htmlFor = 'situation-search';
  label.textContent = tx('searchLabel', lang);

  const input = document.createElement('input');
  input.id = 'situation-search';
  input.className = 'ux-search';
  input.type = 'search';
  input.name = 'q';
  input.autocomplete = 'off';
  input.enterKeyHint = 'search';
  input.placeholder = tx('searchPh', lang);
  input.value = query;
  input.addEventListener('input', () => {
    query = input.value;
    paint();
  });
  form.append(label, input);

  const chips = document.createElement('div');
  chips.className = 'ux-chips';
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', tx('popular', lang));
  POPULAR.forEach((id) => {
    const situation = situations.find((item) => item.id === id);
    if (!situation) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ds-tile';
    button.textContent = situation.text[lang];
    button.addEventListener('click', () => {
      query = situation.text[lang];
      input.value = query;
      paint();
      input.focus();
    });
    chips.append(button);
  });
  form.append(chips);

  const status = document.createElement('p');
  status.className = 'ds-sr-only';
  status.setAttribute('aria-live', 'polite');

  const body = document.createElement('div');
  body.id = 'home-body';

  const cta = document.createElement('a');
  cta.className = 'ds-action ds-arrow ux-mt-6';
  cta.href = pathFor(lang, { name: 'quiz' });
  cta.textContent = tx('quizCta', lang);

  main.append(hero, form, status, body, cta);

  const paint = () => {
    body.replaceChildren();
    const q = query.trim();
    if (!q) {
      status.textContent = '';
      const group = document.createElement('div');
      group.className = 'ds-group';
      const heading = document.createElement('h2');
      heading.className = 'ds-section-title';
      heading.textContent = tx('lawsHeading', lang);
      group.append(heading);
      laws.forEach((law) => group.append(lawRow(law.slug, lang)));
      body.append(group);
      return;
    }

    const found = situations.filter((item) => matchSituation(item, q, lang));
    status.textContent = found.length
      ? (lang === 'ru' ? `Найдено: ${found.length}` : `Found: ${found.length}`)
      : tx('noMatch', lang);

    const group = document.createElement('div');
    group.className = 'ds-group';
    const heading = document.createElement('h2');
    heading.className = 'ds-section-title';
    heading.textContent = tx('matches', lang);
    group.append(heading);

    if (!found.length) {
      const empty = document.createElement('p');
      empty.className = 'ds-muted';
      empty.textContent = tx('noMatch', lang);
      group.append(empty);
      body.append(group);
      return;
    }

    found.forEach((situation) => {
      const law = lawBySlug(situation.law);
      if (!law) return;
      const phrase = law.phrases[situation.phraseIndex] ?? law.phrases[0];
      const row = document.createElement('article');
      row.className = 'ds-unit ds-unit--static';
      const title = document.createElement('a');
      title.className = 'ds-unit__title';
      title.href = pathFor(lang, { name: 'law', slug: law.slug });
      title.textContent = situation.text[lang];
      const sub = document.createElement('p');
      sub.className = 'ds-unit__sub';
      sub.textContent = law.name[lang];
      const quote = document.createElement('p');
      quote.className = 'ux-phrase__text';
      quote.textContent = phrase?.[lang] ?? '';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ds-textbutton';
      button.textContent = tx('copy', lang);
      button.addEventListener('click', async () => {
        const ok = await copyText(phrase?.[lang] ?? '');
        toast(ok ? tx('copied', lang) : tx('copyFail', lang));
      });
      row.append(title, sub, quote, button);
      group.append(row);
    });
    body.append(group);
  };

  paint();
}

function lawRow(slug: string, lang: Lang): HTMLAnchorElement {
  const law = lawBySlug(slug)!;
  const link = document.createElement('a');
  link.className = 'ds-unit';
  link.href = pathFor(lang, { name: 'law', slug });
  const title = document.createElement('div');
  title.className = 'ds-unit__title ds-arrow';
  title.textContent = law.name[lang];
  const sub = document.createElement('div');
  sub.className = 'ds-unit__sub';
  sub.textContent = `${lawNumber(slug)} · ${law.summary[lang]}`;
  link.append(title, sub);
  return link;
}
