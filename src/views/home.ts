import { marks } from '../marks';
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
  hero.className = 'hero';
  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.textContent = tx('heroTitle', lang);
  const sub = document.createElement('p');
  sub.className = 'lede';
  sub.textContent = tx('heroSub', lang);
  hero.append(h1, sub);

  const form = document.createElement('form');
  form.className = 'search';
  form.setAttribute('role', 'search');
  form.addEventListener('submit', (event) => event.preventDefault());

  const label = document.createElement('label');
  label.htmlFor = 'situation-search';
  label.textContent = tx('searchLabel', lang);

  const input = document.createElement('input');
  input.id = 'situation-search';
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
  chips.className = 'chips';
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', tx('popular', lang));
  POPULAR.forEach((id) => {
    const situation = situations.find((item) => item.id === id);
    if (!situation) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.textContent = situation.text[lang];
    button.addEventListener('click', () => {
      query = situation.text[lang];
      input.value = query;
      paint();
      input.focus();
    });
    chips.append(button);
  });

  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');

  const body = document.createElement('div');
  body.id = 'home-body';

  const cta = document.createElement('a');
  cta.className = 'cta';
  cta.href = pathFor(lang, { name: 'quiz' });
  cta.textContent = tx('quizCta', lang);

  main.append(hero, form, chips, status, body, cta);

  const paint = () => {
    body.replaceChildren();
    const q = query.trim();
    if (!q) {
      status.textContent = '';
      const heading = document.createElement('h2');
      heading.className = 'section-title';
      heading.textContent = tx('lawsHeading', lang);
      const grid = document.createElement('div');
      grid.className = 'law-grid';
      laws.forEach((law) => grid.append(lawCard(law.slug, lang)));
      body.append(heading, grid);
      return;
    }

    const found = situations.filter((item) => matchSituation(item, q, lang));
    status.textContent = found.length
      ? (lang === 'ru' ? `Найдено: ${found.length}` : `Found: ${found.length}`)
      : tx('noMatch', lang);

    const heading = document.createElement('h2');
    heading.className = 'section-title';
    heading.textContent = tx('matches', lang);
    body.append(heading);

    if (!found.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = tx('noMatch', lang);
      body.append(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'results';
    found.forEach((situation) => {
      const law = lawBySlug(situation.law);
      if (!law) return;
      const phrase = law.phrases[situation.phraseIndex] ?? law.phrases[0];
      const card = document.createElement('article');
      card.className = 'result';
      const h3 = document.createElement('h3');
      const link = document.createElement('a');
      link.href = pathFor(lang, { name: 'law', slug: law.slug });
      link.textContent = situation.text[lang];
      h3.append(link);
      const kicker = document.createElement('p');
      kicker.className = 'kicker';
      kicker.textContent = law.name[lang];
      const quote = document.createElement('p');
      quote.className = 'result__phrase';
      quote.textContent = phrase?.[lang] ?? '';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'text-btn';
      button.textContent = tx('copy', lang);
      button.addEventListener('click', async () => {
        const ok = await copyText(phrase?.[lang] ?? '');
        toast(ok ? tx('copied', lang) : tx('copyFail', lang));
      });
      card.append(h3, kicker, quote, button);
      list.append(card);
    });
    body.append(list);
  };

  paint();
}

function lawCard(slug: string, lang: Lang): HTMLAnchorElement {
  const law = lawBySlug(slug)!;
  const link = document.createElement('a');
  link.className = 'card';
  link.href = pathFor(lang, { name: 'law', slug });
  const index = document.createElement('span');
  index.className = 'card__i';
  index.textContent = lawNumber(slug);
  const name = document.createElement('span');
  name.className = 'card__name';
  name.textContent = law.name[lang];
  const mark = document.createElement('span');
  mark.className = 'card__mark';
  mark.innerHTML = marks[law.demo] ?? '';
  const summary = document.createElement('span');
  summary.className = 'card__sum';
  summary.textContent = law.summary[lang];
  link.append(index, mark, name, summary);
  return link;
}
