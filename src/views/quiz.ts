import { downloadBlob, renderResultCard, xIntent } from '../card';
import { lawBySlug, quizPool } from '../content';
import { mountDemo } from '../demos';
import { tx, rankTitle } from '../i18n';
import { onLeave } from '../lifecycle';
import { pathFor } from '../router';
import { getBest, recordScore } from '../storage';
import type { Lang, QuizQuestion } from '../types';

let cardGen = 0;

export function invalidateCards(): void {
  cardGen += 1;
}

type Asked = {
  question: QuizQuestion;
  options: string[];
  picked: string | null;
};

type Run = {
  asked: Asked[];
  index: number;
  phase: 'ask' | 'result';
  recorded: { best: number; isNew: boolean } | null;
};

let run: Run | null = null;

export function quizTitle(lang: Lang): string {
  return tx('navQuiz', lang);
}

export function viewQuiz(main: HTMLElement, lang: Lang): void {
  const state = ensureRun();
  if (state.phase === 'result') {
    viewResult(main, lang, state);
    return;
  }
  viewQuestion(main, lang, state);
}

function ensureRun(): Run {
  if (!run) {
    const chosen = shuffle(quizPool).slice(0, 8);
    run = {
      phase: 'ask',
      index: 0,
      recorded: null,
      asked: chosen.map((question) => ({
        question,
        options: shuffle(question.options),
        picked: null,
      })),
    };
  }
  return run;
}

function viewQuestion(main: HTMLElement, lang: Lang, state: Run): void {
  const current = state.asked[state.index];
  if (!current) return;
  const total = state.asked.length;

  const kicker = document.createElement('p');
  kicker.className = 'kicker';
  kicker.textContent = `${tx('question', lang)} ${state.index + 1} ${tx('scoreOf', lang)} ${total}`;

  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.className = 'prompt';
  h1.textContent = current.question.prompt[lang];

  main.append(kicker, h1);

  if (current.question.demo) {
    const host = document.createElement('div');
    host.className = 'demo demo--still';
    mountDemo(current.question.demo, host, lang, false);
    main.append(host);
  }

  const group = document.createElement('div');
  group.className = 'options';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', tx('quizTitle', lang));

  const feedback = document.createElement('p');
  feedback.className = 'feedback';
  feedback.setAttribute('aria-live', 'polite');

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'text-btn next';
  next.hidden = current.picked === null;
  next.textContent = state.index === total - 1 ? tx('seeResult', lang) : tx('next', lang);
  next.addEventListener('click', () => {
    if (state.index === total - 1) state.phase = 'result';
    else state.index += 1;
    rerender();
  });

  current.options.forEach((slug) => {
    const law = lawBySlug(slug);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    const name = document.createElement('span');
    name.textContent = law?.name[lang] ?? slug;
    const tag = document.createElement('span');
    tag.className = 'option__tag';
    button.append(name, tag);
    if (current.picked) decorate(button, slug, current, lang);
    else {
      button.addEventListener('click', () => {
        if (current.picked) return;
        current.picked = slug;
        group.querySelectorAll<HTMLButtonElement>('.option').forEach((node) => {
          const pickedSlug = current.options[Array.from(group.children).indexOf(node)];
          if (!pickedSlug) return;
          decorate(node, pickedSlug, current, lang);
          node.disabled = true;
        });
        const right = slug === current.question.answer;
        const answerName = lawBySlug(current.question.answer)?.name[lang] ?? '';
        feedback.textContent = right
          ? `${tx('correct', lang)}. ${current.question.explain[lang]}`
          : `${tx('notThis', lang)}. ${answerName}. ${current.question.explain[lang]}`;
        next.hidden = false;
        next.focus();
      });
    }
    group.append(button);
  });

  if (current.picked) {
    const right = current.picked === current.question.answer;
    const answerName = lawBySlug(current.question.answer)?.name[lang] ?? '';
    feedback.textContent = right
      ? `${tx('correct', lang)}. ${current.question.explain[lang]}`
      : `${tx('notThis', lang)}. ${answerName}. ${current.question.explain[lang]}`;
  }

  const best = getBest();
  if (best !== null && state.index === 0 && current.picked === null) {
    const note = document.createElement('p');
    note.className = 'best';
    note.textContent = `${tx('best', lang)} ${best}/8`;
    main.append(note);
  }

  main.append(group, feedback, next);
}

function decorate(button: HTMLButtonElement, slug: string, current: Asked, lang: Lang): void {
  button.disabled = true;
  const tag = button.querySelector('.option__tag');
  if (slug === current.question.answer) {
    button.classList.add('is-right');
    if (tag) tag.textContent = tx('correct', lang);
    return;
  }
  if (slug === current.picked) {
    button.classList.add('is-wrong');
    if (tag) tag.textContent = tx('notThis', lang);
  }
}

function viewResult(main: HTMLElement, lang: Lang, state: Run): void {
  const total = state.asked.length;
  const score = state.asked.filter((item) => item.picked === item.question.answer).length;
  if (!state.recorded) state.recorded = recordScore(score);
  const title = rankTitle(score, lang);
  const missed = missedLaws(state);

  const kicker = document.createElement('p');
  kicker.className = 'kicker';
  kicker.textContent = tx('result', lang);
  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.className = 'score';
  h1.textContent = `${score}/${total}`;
  const rank = document.createElement('p');
  rank.className = 'rank';
  rank.textContent = title;
  const best = document.createElement('p');
  best.className = 'best';
  best.textContent = state.recorded.isNew
    ? `${tx('newBest', lang)} · ${state.recorded.best}/8`
    : `${tx('best', lang)} ${state.recorded.best}/8`;

  main.append(kicker, h1, rank, best);

  const review = document.createElement('section');
  const h2 = document.createElement('h2');
  h2.textContent = tx('missed', lang);
  review.append(h2);
  if (!missed.length) {
    const clean = document.createElement('p');
    clean.textContent = tx('clean', lang);
    review.append(clean);
  } else {
    const list = document.createElement('ul');
    list.className = 'related';
    missed.forEach((slug) => {
      const law = lawBySlug(slug);
      if (!law) return;
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = pathFor(lang, { name: 'law', slug });
      link.textContent = law.name[lang];
      li.append(link);
      list.append(li);
    });
    review.append(list);
  }
  main.append(review);

  const figure = document.createElement('figure');
  figure.className = 'card-preview';
  const status = document.createElement('p');
  status.className = 'demo-hint';
  status.textContent = tx('drawing', lang);
  const image = document.createElement('img');
  image.width = 1200;
  image.height = 630;
  image.alt = `${tx('cardAlt', lang)}: ${score}/8, ${title}`;
  image.hidden = true;
  figure.append(status, image);
  main.append(figure);

  const actions = document.createElement('div');
  actions.className = 'result-actions';
  const download = document.createElement('button');
  download.type = 'button';
  download.className = 'text-btn';
  download.textContent = tx('download', lang);
  download.disabled = true;
  const share = document.createElement('a');
  share.className = 'text-btn';
  share.target = '_blank';
  share.rel = 'noopener noreferrer';
  share.href = xIntent(lang, score, title);
  share.textContent = tx('shareX', lang);
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'text-btn';
  again.textContent = tx('again', lang);
  again.addEventListener('click', () => {
    run = null;
    rerender();
  });
  actions.append(download, share, again);
  main.append(actions);

  const gen = cardGen;
  void renderResultCard({ score, title, lang }).then((blob) => {
    const url = URL.createObjectURL(blob);
    if (gen !== cardGen || !run || run.phase !== 'result') {
      URL.revokeObjectURL(url);
      return;
    }
    onLeave(() => URL.revokeObjectURL(url));
    image.src = url;
    image.hidden = false;
    status.hidden = true;
    download.disabled = false;
    download.addEventListener('click', () => downloadBlob(blob, `ux-laws-${score}-of-8.png`));
  }).catch(() => {
    if (gen !== cardGen) return;
    status.textContent = tx('copyFail', lang);
  });
}

function missedLaws(state: Run): string[] {
  const slugs: string[] = [];
  state.asked.forEach((item) => {
    if (item.picked !== item.question.answer && !slugs.includes(item.question.answer)) {
      slugs.push(item.question.answer);
    }
  });
  return slugs;
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i] as T;
    const b = copy[j] as T;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

function rerender(): void {
  document.dispatchEvent(new Event('ux-laws:render'));
}
