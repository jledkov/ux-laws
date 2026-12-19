export type Lang = 'en' | 'ru';

export type Tone = 'soft' | 'firm';

export type Localized = { en: string; ru: string };

export type Law = {
  slug: string;
  name: Localized;
  author: Localized;
  summary: Localized;
  details: Localized;
  phrases: { tone: Tone; en: string; ru: string }[];
  demo?: string;
  related: string[];
  source: string;
};

export type Situation = {
  id: string;
  text: Localized;
  keywords: { en: string[]; ru: string[] };
  law: string;
  phraseIndex: number;
};

export type QuizQuestion = {
  id: string;
  prompt: Localized;
  demo?: string;
  options: string[];
  answer: string;
  explain: Localized;
};
