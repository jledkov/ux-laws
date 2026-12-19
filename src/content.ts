import lawsJson from './data/laws.json';
import situationsJson from './data/situations.json';
import quizJson from './data/quiz.json';
import type { Lang, Law, QuizQuestion, Situation } from './types';

export const laws = lawsJson as Law[];
export const situations = situationsJson as Situation[];
export const quizPool = quizJson as QuizQuestion[];

export function lawBySlug(slug: string): Law | undefined {
  return laws.find((law) => law.slug === slug);
}

export function situationById(id: string): Situation | undefined {
  return situations.find((item) => item.id === id);
}

export function lawNumber(slug: string): string {
  const index = laws.findIndex((law) => law.slug === slug);
  return String(index + 1).padStart(2, '0');
}

export function lawsByAuthor(lang: Lang): { author: string; laws: Law[] }[] {
  const groups: { author: string; laws: Law[] }[] = [];
  for (const law of laws) {
    const author = law.author[lang];
    const last = groups[groups.length - 1];
    if (last && last.author === author) last.laws.push(law);
    else groups.push({ author, laws: [law] });
  }
  return groups;
}
