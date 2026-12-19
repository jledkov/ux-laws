import { copyText } from '../copy';
import { lawBySlug, laws, situationById, situations } from '../content';
import { tx } from '../i18n';
import { pathFor } from '../router';
import { toast } from '../toast';
import type { Lang, Situation } from '../types';

export function situationsTitle(lang: Lang): string {
  return tx('navSituations', lang);
}

export function situationTitle(lang: Lang, id: string): string | null {
  const situation = situationById(id);
  return situation ? situation.text[lang] : null;
}

export function viewSituations(main: HTMLElement, lang: Lang): void {
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    if (situationById(id)) {
      history.replaceState(null, '', pathFor(lang, { name: 'situation', id }));
      document.dispatchEvent(new Event('ux-laws:render'));
      return;
    }
  }

  const h1 = document.createElement('h1');
  h1.className = 'ds-sr-only';
  h1.tabIndex = -1;
  h1.textContent = tx('navSituations', lang);
  main.append(h1);

  laws.forEach((law) => {
    const rows = situations.filter((item) => item.law === law.slug);
    if (!rows.length) return;
    const section = document.createElement('section');
    section.className = 'ds-group';
    const heading = document.createElement('h2');
    heading.className = 'ds-section-title';
    heading.textContent = law.name[lang];
    section.append(heading);
    rows.forEach((situation) => section.append(situationRow(situation, lang)));
    main.append(section);
  });
}

function situationRow(situation: Situation, lang: Lang): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'ds-unit';
  link.href = pathFor(lang, { name: 'situation', id: situation.id });
  const title = document.createElement('div');
  title.className = 'ds-unit__title ds-arrow';
  title.textContent = situation.text[lang];
  link.append(title);
  return link;
}

export function viewSituation(main: HTMLElement, lang: Lang, id: string): void {
  const situation = situationById(id);
  const law = situation ? lawBySlug(situation.law) : undefined;
  if (!situation || !law) {
    const h1 = document.createElement('h1');
    h1.className = 'ds-t-heading-l ds-trim-end';
    h1.tabIndex = -1;
    h1.textContent = tx('notFoundTitle', lang);
    const p = document.createElement('p');
    p.className = 'ds-lead ds-lead--wide';
    p.textContent = tx('notFoundBody', lang);
    const link = document.createElement('a');
    link.className = 'ds-action ds-arrow';
    link.href = pathFor(lang, { name: 'situations' });
    link.textContent = tx('navSituations', lang);
    main.append(h1, p, link);
    return;
  }

  const phrase = law.phrases[situation.phraseIndex] ?? law.phrases[0];
  const kicker = document.createElement('p');
  kicker.className = 'ds-t-label ds-accent-text';
  kicker.textContent = law.name[lang];

  const h1 = document.createElement('h1');
  h1.className = 'ds-t-heading-l ds-trim-end ux-mt-1';
  h1.tabIndex = -1;
  h1.textContent = situation.text[lang];

  const quote = document.createElement('p');
  quote.className = 'ux-phrase__text ux-mt-3';
  quote.textContent = phrase?.[lang] ?? '';

  const actions = document.createElement('div');
  actions.className = 'ux-actions';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'ds-textbutton';
  copy.textContent = tx('copy', lang);
  copy.addEventListener('click', async () => {
    const ok = await copyText(phrase?.[lang] ?? '');
    toast(ok ? tx('copied', lang) : tx('copyFail', lang));
  });

  const open = document.createElement('a');
  open.className = 'ds-action ds-arrow';
  open.href = pathFor(lang, { name: 'law', slug: law.slug });
  open.textContent = tx('openLaw', lang);
  actions.append(copy, open);

  main.append(kicker, h1, quote, actions);
}
