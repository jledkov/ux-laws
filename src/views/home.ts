import { lawNumber, lawsByAuthor } from '../content';
import { pathFor } from '../router';
import type { Lang } from '../types';
import { tx } from '../i18n';

export function homeTitle(lang: Lang): string {
  return tx('navLaws', lang);
}

export function viewHome(main: HTMLElement, lang: Lang): void {
  const h1 = document.createElement('h1');
  h1.className = 'ds-sr-only';
  h1.tabIndex = -1;
  h1.textContent = tx('navLaws', lang);
  main.append(h1);

  lawsByAuthor(lang).forEach((group) => {
    const section = document.createElement('section');
    section.className = 'ds-group';
    const heading = document.createElement('h2');
    heading.className = 'ds-section-title';
    heading.textContent = group.author;
    section.append(heading);
    group.laws.forEach((law) => {
      const link = document.createElement('a');
      link.className = 'ds-unit';
      link.href = pathFor(lang, { name: 'law', slug: law.slug });
      const title = document.createElement('div');
      title.className = 'ds-unit__title ds-arrow';
      title.textContent = law.name[lang];
      const sub = document.createElement('div');
      sub.className = 'ds-unit__sub';
      sub.textContent = `${lawNumber(law.slug)} · ${law.summary[lang]}`;
      link.append(title, sub);
      section.append(link);
    });
    main.append(section);
  });
}
