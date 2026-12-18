import { copyText } from '../copy';
import { lawBySlug, lawNumber } from '../content';
import { mountDemo } from '../demos';
import { tx } from '../i18n';
import { pathFor } from '../router';
import { toast } from '../toast';
import type { Lang, Law } from '../types';

export function lawTitle(lang: Lang, slug: string): string | null {
  const law = lawBySlug(slug);
  return law ? law.name[lang] : null;
}

export function viewLaw(main: HTMLElement, lang: Lang, slug: string): void {
  const law = lawBySlug(slug);
  if (!law) {
    viewMissing(main, lang);
    return;
  }

  const back = document.createElement('a');
  back.className = 'ds-action ds-arrow-start';
  back.href = pathFor(lang, { name: 'home' });
  back.textContent = tx('back', lang);

  const kicker = document.createElement('p');
  kicker.className = 'ds-t-label ds-accent-text ux-mt-4';
  kicker.textContent = lawNumber(slug);

  const h1 = document.createElement('h1');
  h1.className = 'ds-t-heading-xl ds-trim-end ux-mt-1';
  h1.tabIndex = -1;
  h1.textContent = law.name[lang];

  const other = document.createElement('p');
  other.className = 'ux-other-name';
  other.lang = lang === 'en' ? 'ru' : 'en';
  other.textContent = law.name[lang === 'en' ? 'ru' : 'en'];

  const summary = document.createElement('p');
  summary.className = 'ds-t-body-l-strong ux-mt-3';
  summary.textContent = law.summary[lang];

  const details = document.createElement('div');
  details.className = 'ds-prose ux-mt-2';
  const detailsP = document.createElement('p');
  detailsP.textContent = law.details[lang];
  details.append(detailsP);

  const demoHost = document.createElement('div');
  demoHost.className = 'ux-demo';
  mountDemo(law.demo, demoHost, lang, true);

  const phrases = document.createElement('section');
  phrases.className = 'ds-group';
  const h2 = document.createElement('h2');
  h2.className = 'ds-section-title';
  h2.textContent = tx('howToSay', lang);
  phrases.append(h2);
  law.phrases.forEach((phrase) => {
    const block = document.createElement('article');
    block.className = 'ux-phrase';
    const tone = document.createElement('p');
    tone.className = 'ds-t-label ds-accent-text';
    tone.textContent = tx(phrase.tone, lang);
    const text = document.createElement('p');
    text.className = 'ux-phrase__text';
    text.textContent = phrase[lang];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ds-textbutton';
    button.textContent = tx('copy', lang);
    button.addEventListener('click', async () => {
      const ok = await copyText(phrase[lang]);
      toast(ok ? tx('copied', lang) : tx('copyFail', lang));
    });
    block.append(tone, text, button);
    phrases.append(block);
  });

  const related = document.createElement('section');
  related.className = 'ds-group';
  const relatedTitle = document.createElement('h2');
  relatedTitle.className = 'ds-section-title';
  relatedTitle.textContent = tx('related', lang);
  related.append(relatedTitle);
  law.related.forEach((slugRelated) => {
    const item = lawBySlug(slugRelated);
    if (!item) return;
    const link = document.createElement('a');
    link.className = 'ds-unit';
    link.href = pathFor(lang, { name: 'law', slug: item.slug });
    const title = document.createElement('div');
    title.className = 'ds-unit__title ds-arrow';
    title.textContent = item.name[lang];
    link.append(title);
    related.append(link);
  });

  const source = document.createElement('p');
  source.className = 'ux-mt-4';
  const sourceLink = document.createElement('a');
  sourceLink.className = 'ds-link';
  sourceLink.href = law.source;
  sourceLink.target = '_blank';
  sourceLink.rel = 'noopener noreferrer';
  sourceLink.textContent = tx('source', lang);
  source.append(sourceLink);

  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'ds-textbutton ux-mt-3';
  share.textContent = tx('share', lang);
  share.addEventListener('click', () => shareLaw(law, lang));

  main.append(back, kicker, h1, other, summary, details, demoHost, phrases, related, source, share);
}

function viewMissing(main: HTMLElement, lang: Lang): void {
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

async function shareLaw(law: Law, lang: Lang): Promise<void> {
  const url = `${location.origin}${pathFor(lang, { name: 'law', slug: law.slug })}`;
  const payload = { title: law.name[lang], text: law.summary[lang], url };
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  const ok = await copyText(url);
  toast(ok ? tx('linkCopied', lang) : tx('copyFail', lang));
}
