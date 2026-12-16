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
  back.className = 'back';
  back.href = pathFor(lang, { name: 'home' });
  back.textContent = tx('back', lang);

  const kicker = document.createElement('p');
  kicker.className = 'kicker';
  kicker.textContent = lawNumber(slug);

  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.textContent = law.name[lang];

  const other = document.createElement('p');
  other.className = 'other-name';
  other.lang = lang === 'en' ? 'ru' : 'en';
  other.textContent = law.name[lang === 'en' ? 'ru' : 'en'];

  const summary = document.createElement('p');
  summary.className = 'summary';
  summary.textContent = law.summary[lang];

  const details = document.createElement('p');
  details.className = 'details';
  details.textContent = law.details[lang];

  const demoHost = document.createElement('div');
  demoHost.className = 'demo';
  mountDemo(law.demo, demoHost, lang, true);

  const phrases = document.createElement('section');
  phrases.className = 'phrases';
  const h2 = document.createElement('h2');
  h2.textContent = tx('howToSay', lang);
  phrases.append(h2);
  law.phrases.forEach((phrase) => {
    const block = document.createElement('article');
    block.className = 'phrase';
    const tone = document.createElement('p');
    tone.className = 'tone';
    tone.textContent = tx(phrase.tone, lang);
    const text = document.createElement('p');
    text.textContent = phrase[lang];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-btn';
    button.textContent = tx('copy', lang);
    button.addEventListener('click', async () => {
      const ok = await copyText(phrase[lang]);
      toast(ok ? tx('copied', lang) : tx('copyFail', lang));
    });
    block.append(tone, text, button);
    phrases.append(block);
  });

  const related = document.createElement('section');
  const relatedTitle = document.createElement('h2');
  relatedTitle.textContent = tx('related', lang);
  const list = document.createElement('ul');
  list.className = 'related';
  law.related.forEach((slugRelated) => {
    const item = lawBySlug(slugRelated);
    if (!item) return;
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = pathFor(lang, { name: 'law', slug: item.slug });
    link.textContent = item.name[lang];
    li.append(link);
    list.append(li);
  });
  related.append(relatedTitle, list);

  const source = document.createElement('p');
  source.className = 'source';
  const sourceLink = document.createElement('a');
  sourceLink.href = law.source;
  sourceLink.target = '_blank';
  sourceLink.rel = 'noopener noreferrer';
  sourceLink.textContent = tx('source', lang);
  source.append(sourceLink);

  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'text-btn share';
  share.textContent = tx('share', lang);
  share.addEventListener('click', () => shareLaw(law, lang));

  main.append(back, kicker, h1, other, summary, details, demoHost, phrases, related, source, share);
}

function viewMissing(main: HTMLElement, lang: Lang): void {
  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.textContent = tx('notFoundTitle', lang);
  const p = document.createElement('p');
  p.className = 'lede';
  p.textContent = tx('notFoundBody', lang);
  const link = document.createElement('a');
  link.className = 'text-btn';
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
