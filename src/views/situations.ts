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
  h1.className = 'ds-t-heading-l ds-trim-end';
  h1.tabIndex = -1;
  h1.textContent = tx('navSituations', lang);
  const lede = document.createElement('p');
  lede.className = 'ds-lead ds-lead--wide ux-mt-2';
  lede.textContent = tx('situationsLead', lang);

  const group = document.createElement('div');
  group.className = 'ds-group';

  situations.forEach((situation) => {
    const law = lawBySlug(situation.law);
    if (!law) return;
    const phrase = law.phrases[situation.phraseIndex] ?? law.phrases[0];
    const open = openId === situation.id;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ds-unit';
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    const panelId = `sit-${situation.id}`;
    button.setAttribute('aria-controls', panelId);
    button.id = `sit-btn-${situation.id}`;
    const title = document.createElement('div');
    title.className = 'ds-unit__title';
    title.textContent = situation.text[lang];
    const sub = document.createElement('div');
    sub.className = 'ds-unit__sub';
    sub.textContent = law.name[lang];
    button.append(title, sub);

    const panel = document.createElement('div');
    panel.id = panelId;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', button.id);
    panel.hidden = !open;
    panel.className = 'ux-sit-panel';
    const quote = document.createElement('p');
    quote.className = 'ux-phrase__text';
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
    const link = document.createElement('a');
    link.className = 'ds-action ds-arrow';
    link.href = pathFor(lang, { name: 'law', slug: law.slug });
    link.textContent = tx('openLaw', lang);
    actions.append(copy, link);
    panel.append(quote, actions);

    button.addEventListener('click', () => {
      openId = openId === situation.id ? null : situation.id;
      const nextHash = openId ? `#${openId}` : '';
      history.replaceState(null, '', `${location.pathname}${nextHash}`);
      group.querySelectorAll<HTMLButtonElement>('.ds-unit').forEach((node) => {
        const on = node.id === `sit-btn-${openId}`;
        node.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      group.querySelectorAll<HTMLElement>('[role="region"]').forEach((region) => {
        region.hidden = region.id !== `sit-${openId}`;
      });
    });

    group.append(button, panel);
  });

  main.append(h1, lede, group);

  if (openId) {
    document.getElementById(`sit-btn-${openId}`)?.scrollIntoView({ block: 'nearest' });
  }
}
