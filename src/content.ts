import lawsJson from './data/laws.json';
import situationsJson from './data/situations.json';
import quizJson from './data/quiz.json';
import type { Law, QuizQuestion, Situation } from './types';

export const laws = lawsJson as Law[];
export const situations = situationsJson as Situation[];
export const quizPool = quizJson as QuizQuestion[];

export function lawBySlug(slug: string): Law | undefined {
  return laws.find((law) => law.slug === slug);
}

export function lawNumber(slug: string): string {
  const index = laws.findIndex((law) => law.slug === slug);
  return String(index + 1).padStart(2, '0');
}
