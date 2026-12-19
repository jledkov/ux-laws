import type { Lang } from './types';

export type Route =
  | { name: 'home' }
  | { name: 'law'; slug: string }
  | { name: 'situations' }
  | { name: 'situation'; id: string }
  | { name: 'quiz' }
  | { name: 'settings' }
  | { name: 'notfound' };

export function parsePath(pathname: string): { lang: Lang | null; route: Route } {
  const parts = pathname.split('/').filter(Boolean);
  let lang: Lang | null = null;
  if (parts[0] === 'en' || parts[0] === 'ru') {
    lang = parts[0];
    parts.shift();
  }
  if (parts.length === 0) return { lang, route: { name: 'home' } };
  if (parts.length === 1 && parts[0] === 'situations') return { lang, route: { name: 'situations' } };
  if (parts.length === 2 && parts[0] === 'situations' && parts[1]) {
    return { lang, route: { name: 'situation', id: decodeURIComponent(parts[1]) } };
  }
  if (parts.length === 1 && parts[0] === 'quiz') return { lang, route: { name: 'quiz' } };
  if (parts.length === 1 && parts[0] === 'settings') return { lang, route: { name: 'settings' } };
  if (parts.length === 2 && parts[0] === 'law' && parts[1]) {
    return { lang, route: { name: 'law', slug: decodeURIComponent(parts[1]) } };
  }
  return { lang, route: { name: 'notfound' } };
}

export function pathFor(lang: Lang, route: Route): string {
  if (route.name === 'situations') return `/${lang}/situations`;
  if (route.name === 'situation') return `/${lang}/situations/${route.id}`;
  if (route.name === 'quiz') return `/${lang}/quiz`;
  if (route.name === 'settings') return `/${lang}/settings`;
  if (route.name === 'law') return `/${lang}/law/${route.slug}`;
  return `/${lang}`;
}

export function isTab(route: Route): boolean {
  return route.name === 'home' || route.name === 'situations' || route.name === 'quiz';
}
