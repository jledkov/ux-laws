import type { Lang, Situation } from './types';

const STOP = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'too', 'are', 'was', 'has', 'have',
  'its', 'just', 'into', 'your', 'all', 'one', 'no',
  'по', 'на', 'из', 'за', 'не', 'от', 'до', 'или', 'что', 'это', 'как', 'но', 'да', 'же',
  'ли', 'бы', 'то',
]);

export function norm(value: string): string {
  return value
    .toLocaleLowerCase('ru')
    .replaceAll('ё', 'е')
    .replace(/[«»"'“”„`.,!?:;()/\\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchSituation(situation: Situation, query: string, lang: Lang): boolean {
  const q = norm(query);
  if (q.length < 2) return false;
  if (norm(situation.text[lang]).includes(q)) return true;
  const tokens = q.split(' ').filter((token) => token.length >= 2 && !STOP.has(token));
  if (tokens.length === 0) return false;
  const hay = norm(situation.keywords[lang].join(' '));
  return tokens.every((token) => hay.includes(token));
}
