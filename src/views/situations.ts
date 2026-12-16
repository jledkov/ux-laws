import { copyText } from '../copy';
import { lawBySlug, situations } from '../content';
import { tx } from '../i18n';
import { pathFor } from '../router';
import { toast } from '../toast';
import type { Lang } from '../types';

let openId: string | null = null;

export function situationsTitle(lang: Lang): string {
  return tx('navSituations', lang);
}

export function viewSituations(main: HTMLElement, lang: Lang): void {
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    if (situations.some((item) => item.id === id)) openId = id;
  }

  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.textContent = tx('navSituations', lang);
  const lede = document.createElement('p');
  lede.className = 'lede';
  lede.textContent = tx('situationsLead', lang);

  const list = document.createElement('div');
  list.className = 'sits';

  situations.forEach((situation) => {
    const law = lawBySlug(situation.law);
    if (!law) return;
    const phrase = law.phrases[situation.phraseIndex] ?? law.phrases[0];
    const open = openId === situation.id;
    const item = document.createElement('article');
    item.className = 'sit';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sit__btn';
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    const panelId = `sit-${situation.id}`;
    button.setAttribute('aria-controls', panelId);
    button.id = `sit-btn-${situation.id}`;
    const label = document.createElement('span');
    label.textContent = situation.text[lang];
    const lawName = document.createElement('span');
    lawName.className = 'sit__law';
    lawName.textContent = law.name[lang];
    button.append(label, lawName);

    const panel = document.createElement('div');
    panel.id = panelId;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', button.id);
    panel.hidden = !open;
    const quote = document.createElement('p');
    quote.className = 'result__phrase';
    quote.textContent = phrase?.[lang] ?? '';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'text-btn';
    copy.textContent = tx('copy', lang);
    copy.addEventListener('click', async () => {
      const ok = await copyText(phrase?.[lang] ?? '');
      toast(ok ? tx('copied', lang) : tx('copyFail', lang));
    });
    const link = document.createElement('a');
    link.className = 'text-btn';
    link.href = pathFor(lang, { name: 'law', slug: law.slug });
    link.textContent = tx('openLaw', lang);
    const actions = document.createElement('div');
    actions.className = 'sit__actions';
    actions.append(copy, link);
    panel.append(quote, actions);

    button.addEventListener('click', () => {
      openId = openId === situation.id ? null : situation.id;
      const nextHash = openId ? `#${openId}` : '';
      history.replaceState(null, '', `${location.pathname}${nextHash}`);
      list.querySelectorAll<HTMLButtonElement>('.sit__btn').forEach((node) => {
        const on = node.id === `sit-btn-${openId}`;
        node.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      list.querySelectorAll<HTMLElement>('[role="region"]').forEach((region) => {
        region.hidden = region.id !== `sit-${openId}`;
      });
    });

    item.append(button, panel);
    list.append(item);
  });

  main.append(h1, lede, list);

  if (openId) {
    const node = document.getElementById(`sit-btn-${openId}`);
    node?.scrollIntoView({ block: 'nearest' });
  }
}
