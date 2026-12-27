import type { Lang } from './types';

const ui = {
  skip: { en: 'Skip to content', ru: 'К содержанию' },
  navLaws: { en: 'Laws', ru: 'Законы' },
  navSituations: { en: 'Situations', ru: 'Ситуации' },
  navQuiz: { en: 'Quiz', ru: 'Квиз' },
  navSettings: { en: 'Settings', ru: 'Настройки' },
  lang: { en: 'Language', ru: 'Язык' },
  theme: { en: 'Theme', ru: 'Тема' },
  version: { en: 'Version', ru: 'Версия' },
  themeDark: { en: 'Dark', ru: 'Тёмная' },
  themeLight: { en: 'Light', ru: 'Светлая' },
  welcome: { en: 'Win design reviews with UX laws', ru: 'Выигрывай дизайн-ревью с UX-законами' },
  continue: { en: 'Continue', ru: 'Продолжить' },
  languageQuestion: { en: 'Language?', ru: 'Язык?' },
  languageNote: { en: 'English or Russian. You can change this later.', ru: 'Английский или русский. Позже это можно сменить.' },
  english: { en: 'English', ru: 'English' },
  russian: { en: 'Русский', ru: 'Русский' },
  searchLabel: { en: 'Search by situation', ru: 'Поиск по ситуации' },
  searchPh: {
    en: 'Small button, long menu, dull success…',
    ru: 'Маленькая кнопка, длинное меню, скучный успех…',
  },
  matches: { en: 'Matching situations', ru: 'Подходящие ситуации' },
  noMatch: {
    en: 'No situation matches. Try “button”, “menu” or “cart”.',
    ru: 'Ничего не нашлось. Попробуйте «кнопка», «меню» или «корзина».',
  },
  copy: { en: 'Copy', ru: 'Скопировать' },
  copied: { en: 'Copied', ru: 'Скопировано' },
  copyFail: { en: "Couldn't copy", ru: 'Не удалось скопировать' },
  linkCopied: { en: 'Link copied', ru: 'Ссылка скопирована' },
  openLaw: { en: 'Open the law', ru: 'Открыть закон' },
  howToSay: { en: 'How to say it in review', ru: 'Как сказать на ревью' },
  soft: { en: 'Soft', ru: 'Мягко' },
  firm: { en: 'Firm', ru: 'Жёстко' },
  related: { en: 'Related laws', ru: 'Похожие законы' },
  source: { en: 'Source', ru: 'Источник' },
  share: { en: 'Share', ru: 'Поделиться' },
  back: { en: 'Back', ru: 'Назад' },
  situationsLead: {
    en: 'Pick the situation in front of you.',
    ru: 'Выберите ситуацию, которая перед вами.',
  },
  question: { en: 'Question', ru: 'Вопрос' },
  next: { en: 'Next', ru: 'Дальше' },
  seeResult: { en: 'See result', ru: 'К результату' },
  correct: { en: 'Correct', ru: 'Верно' },
  notThis: { en: 'Not this one', ru: 'Не то' },
  best: { en: 'Best', ru: 'Лучший' },
  missed: { en: 'Laws to revisit', ru: 'Законы, где была ошибка' },
  clean: { en: 'Clean run. Every law landed.', ru: 'Чисто. Все законы на месте.' },
  download: { en: 'Download PNG', ru: 'Скачать PNG' },
  shareX: { en: 'Share on X', ru: 'Поделиться в X' },
  again: { en: 'Try again', ru: 'Пройти ещё раз' },
  newBest: { en: 'New best', ru: 'Новый рекорд' },
  drawing: { en: 'Drawing the card…', ru: 'Рисуем карточку…' },
  cardAlt: { en: 'Result card', ru: 'Карточка результата' },
  notFoundTitle: { en: 'Not in the cheat sheet', ru: 'Этого нет в шпаргалке' },
  notFoundBody: { en: 'That page is not here.', ru: 'Такой страницы здесь нет.' },
  about: { en: 'About', ru: 'О приложении' },
  credit: { en: 'Build by Ivan Ledkov with Cursor.', ru: 'Собрал Иван Ледков вместе с Cursor.' },
  privacy: {
    en: 'Your answers never leave your browser. Page views are counted with Vercel Web Analytics.',
    ru: 'Ответы не покидают браузер. Просмотры страниц считает Vercel Web Analytics.',
  },
  scoreOf: { en: 'of', ru: 'из' },
  heroTitle: { en: 'Win design reviews with UX laws', ru: 'Выигрывай дизайн-ревью с UX-законами' },
} as const;

export type UiKey = keyof typeof ui;

export function tx(key: UiKey, lang: Lang): string {
  return ui[key][lang];
}

export function rankTitle(score: number, lang: Lang): string {
  if (score <= 3) return lang === 'ru' ? 'Стажёр' : 'Intern';
  if (score <= 5) return lang === 'ru' ? 'Мидл' : 'Mid';
  if (score <= 7) return lang === 'ru' ? 'Сеньор' : 'Senior';
  return lang === 'ru' ? 'Арт-директор' : 'Art director';
}
