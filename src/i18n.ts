import type { Lang, Localized } from './types';

const ui = {
  skip: { en: 'Skip to content', ru: 'К содержанию' },
  navSituations: { en: 'Situations', ru: 'Ситуации' },
  navQuiz: { en: 'Quiz', ru: 'Квиз' },
  lang: { en: 'Language', ru: 'Язык' },
  home: { en: 'UX Laws, home', ru: 'UX Laws, на главную' },
  themeDark: { en: 'Dark', ru: 'Тёмная' },
  themeLight: { en: 'Light', ru: 'Светлая' },
  themeToDark: { en: 'Switch to dark theme', ru: 'Включить тёмную тему' },
  themeToLight: { en: 'Switch to light theme', ru: 'Включить светлую тему' },
  heroTitle: { en: 'Win design reviews with UX laws', ru: 'Выигрывай дизайн-ревью с UX-законами' },
  heroSub: {
    en: 'Ten laws, a phrase for the review, and a two-minute quiz.',
    ru: 'Десять законов, фраза для ревью и квиз на две минуты.',
  },
  searchLabel: { en: 'Search by situation', ru: 'Поиск по ситуации' },
  searchPh: {
    en: 'Small button, long menu, dull success…',
    ru: 'Маленькая кнопка, длинное меню, скучный успех…',
  },
  popular: { en: 'Common situations', ru: 'Частые ситуации' },
  lawsHeading: { en: 'Ten laws', ru: 'Десять законов' },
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
  allSituations: { en: 'All situations', ru: 'Все ситуации' },
  quizCta: { en: 'Take the 2-minute quiz', ru: 'Пройти квиз за 2 минуты' },
  before: { en: 'Before', ru: 'До' },
  after: { en: 'After', ru: 'После' },
  demoLabel: { en: 'Before or after', ru: 'До или после' },
  howToSay: { en: 'How to say it in review', ru: 'Как сказать на ревью' },
  soft: { en: 'Soft', ru: 'Мягко' },
  firm: { en: 'Firm', ru: 'Жёстко' },
  related: { en: 'Related laws', ru: 'Похожие законы' },
  source: { en: 'Source', ru: 'Источник' },
  share: { en: 'Share', ru: 'Поделиться' },
  back: { en: 'All laws', ru: 'Все законы' },
  situationsLead: {
    en: 'Pick the situation in front of you. Copy a phrase, then open the law if you need the demo.',
    ru: 'Выберите ситуацию, которая перед вами. Скопируйте фразу и откройте закон, если нужно демо.',
  },
  quizKicker: { en: 'Eight questions · about two minutes', ru: 'Восемь вопросов · около двух минут' },
  quizTitle: { en: 'Which law is this?', ru: 'Какой закон здесь?' },
  best: { en: 'Best', ru: 'Лучший' },
  question: { en: 'Question', ru: 'Вопрос' },
  next: { en: 'Next', ru: 'Дальше' },
  seeResult: { en: 'See result', ru: 'К результату' },
  correct: { en: 'Correct', ru: 'Верно' },
  notThis: { en: 'Not this one', ru: 'Не то' },
  result: { en: 'Result', ru: 'Результат' },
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
  footerCompanion: { en: 'A companion to', ru: 'Продолжение' },
  footerPrivacy: { en: 'Nothing leaves your browser.', ru: 'Ничего не покидает браузер.' },
  madeBy: { en: 'Made by', ru: 'Сделал' },
  scoreOf: { en: 'of', ru: 'из' },
} as const;

export type UiKey = keyof typeof ui;

export function tx(key: UiKey, lang: Lang): string {
  return ui[key][lang];
}

export const demoHint: Record<string, Localized> = {
  fitts: {
    en: 'A small far target versus a large one in the thumb zone.',
    ru: 'Мелкая дальняя цель против большой в зоне большого пальца.',
  },
  hick: {
    en: 'Twelve loose items versus four groups.',
    ru: 'Двенадцать пунктов россыпью против четырёх групп.',
  },
  miller: {
    en: 'One unbroken string versus chunks of four.',
    ru: 'Сплошная строка против групп по четыре цифры.',
  },
  jakob: {
    en: 'Cart on the left versus cart at the top right.',
    ru: 'Корзина слева против корзины справа вверху.',
  },
  doherty: {
    en: 'Press Pay. Before: 1.5s of silence. After: an instant optimistic state.',
    ru: 'Нажмите «Оплатить». До: 1,5 с тишины. После: мгновенное оптимистичное состояние.',
  },
  tesler: {
    en: 'Eight address fields versus a postal code the product resolves. Try 101000.',
    ru: 'Восемь полей адреса против индекса, который продукт разбирает сам. Попробуйте 101000.',
  },
  'peak-end': {
    en: 'A dry “Done” versus an ending people remember.',
    ru: 'Сухое «Готово» против финала, который запоминается.',
  },
  aesthetic: {
    en: 'The same day pass, raw and then finished.',
    ru: 'Тот же дневной билет: сырой, потом собранный.',
  },
  'von-restorff': {
    en: 'Three identical actions versus one that stands out.',
    ru: 'Три одинаковых действия против одного, которое выделяется.',
  },
  'goal-gradient': {
    en: 'An empty 0/10 versus a bar that has already started, 2/12.',
    ru: 'Пустой 0/10 против бара, который уже начат: 2/12.',
  },
};

export function rankTitle(score: number, lang: Lang): string {
  if (score <= 3) return lang === 'ru' ? 'Стажёр' : 'Intern';
  if (score <= 5) return lang === 'ru' ? 'Мидл' : 'Mid';
  if (score <= 7) return lang === 'ru' ? 'Сеньор' : 'Senior';
  return lang === 'ru' ? 'Арт-директор' : 'Art director';
}
