import type { Lang } from './types';

const LANG = 'ux-laws:lang';
const THEME = 'ux-laws:theme';
const BEST = 'ux-laws:quiz-best';

export type ThemeChoice = 'light' | 'dark';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private mode and quota failures stay in memory for this visit. */
  }
}

export function getStoredLang(): Lang | null {
  const value = read(LANG);
  return value === 'en' || value === 'ru' ? value : null;
}

export function setStoredLang(lang: Lang): void {
  write(LANG, lang);
}

export function getStoredTheme(): ThemeChoice | null {
  const value = read(THEME);
  return value === 'light' || value === 'dark' ? value : null;
}

export function setStoredTheme(theme: ThemeChoice): void {
  write(THEME, theme);
}

export function getBest(): number | null {
  const value = read(BEST);
  if (value === null || value === '') return null;
  const score = Number(value);
  if (!Number.isInteger(score) || score < 0 || score > 8) return null;
  return score;
}

export function recordScore(score: number): { best: number; isNew: boolean } {
  const prev = getBest();
  const isNew = prev === null || score > prev;
  const best = isNew ? score : (prev ?? score);
  if (isNew) write(BEST, String(score));
  return { best, isNew };
}
