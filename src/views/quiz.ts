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
  kicker.className = 'ds-t-label ds-accent-text';
  kicker.textContent = `${tx('question', lang)} ${state.index + 1} ${tx('scoreOf', lang)} ${total}`;

  const h1 = document.createElement('h1');
  h1.tabIndex = -1;
  h1.className = 'ds-t-question ds-trim-end ux-mt-1';
  h1.textContent = current.question.prompt[lang];

  main.append(kicker, h1);

  if (current.question.demo) {
    const host = document.createElement('div');
    host.className = 'ux-demo';
    mountDemo(current.question.demo, host, lang, false);
    main.append(host);
  }

  const group = document.createElement('div');
  group.className = 'ds-group ux-mt-4';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', tx('quizTitle', lang));

  const feedback = document.createElement('div');
  feedback.className = 'ds-verdict';
  feedback.setAttribute('aria-live', 'polite');
  feedback.hidden = current.picked === null;

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'ds-action ds-arrow ux-mt-3';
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
    button.className = 'ds-option';
    button.textContent = law?.name[lang] ?? slug;
    if (current.picked) decorate(button, slug, current);
    else {
      button.addEventListener('click', () => {
        if (current.picked) return;
        current.picked = slug;
        group.querySelectorAll<HTMLButtonElement>('.ds-option').forEach((node, index) => {
          const pickedSlug = current.options[index];
          if (!pickedSlug) return;
          decorate(node, pickedSlug, current);
          node.disabled = true;
        });
        showFeedback(feedback, current, lang);
        next.hidden = false;
        next.focus();
      });
    }
    group.append(button);
  });

  if (current.picked) showFeedback(feedback, current, lang);

  const best = getBest();
  if (best !== null && state.index === 0 && current.picked === null) {
    const note = document.createElement('p');
    note.className = 'ds-muted ux-mt-2';
    note.textContent = `${tx('best', lang)} ${best}/8`;
    main.append(note);
  }

  main.append(group, feedback, next);
}

function decorate(button: HTMLButtonElement, slug: string, current: Asked): void {
  button.disabled = true;
  if (slug === current.question.answer) {
    button.classList.add('is-correct');
    return;
  }
  if (slug === current.picked) button.classList.add('is-wrong');
}

function showFeedback(node: HTMLElement, current: Asked, lang: Lang): void {
  node.hidden = false;
  node.replaceChildren();
  const right = current.picked === current.question.answer;
  node.className = right ? 'ds-verdict is-ok' : 'ds-verdict';
  const title = document.createElement('p');
  title.className = 'ds-verdict__title';
  title.textContent = right ? tx('correct', lang) : tx('notThis', lang);
  const text = document.createElement('p');
  text.className = 'ds-verdict__text';
  if (right) text.textContent = current.question.explain[lang];
  else {
    const answerName = lawBySlug(current.question.answer)?.name[lang] ?? '';
    text.textContent = `${answerName}. ${current.question.explain[lang]}`;
  }
  node.append(title, text);
}

function viewResult(main: HTMLElement, lang: Lang, state: Run): void {
  const total = state.asked.length;
  const score = state.asked.filter((item) => item.picked === item.question.answer).length;
  if (!state.recorded) state.recorded = recordScore(score);
  const title = rankTitle(score, lang);
  const missed = missedLaws(state);

  const result = document.createElement('section');
  result.className = 'ds-result ux-result-bleed';
  const label = document.createElement('p');
  label.className = 'ds-poster__label';
  label.textContent = tx('result', lang);
  const number = document.createElement('h1');
  number.className = 'ds-result__number ds-trim-end';
  number.tabIndex = -1;
  number.textContent = `${score}/${total}`;
  const rank = document.createElement('p');
  rank.className = 'ds-result__title';
  rank.textContent = title;
  const best = document.createElement('p');
  best.className = 'ds-result__note';
  best.textContent = state.recorded.isNew
    ? `${tx('newBest', lang)} · ${state.recorded.best}/8`
    : `${tx('best', lang)} ${state.recorded.best}/8`;
  result.append(label, number, rank, best);
  main.append(result);

  const review = document.createElement('section');
  review.className = 'ds-group';
  const h2 = document.createElement('h2');
  h2.className = 'ds-section-title';
  h2.textContent = tx('missed', lang);
  review.append(h2);
  if (!missed.length) {
    const clean = document.createElement('p');
    clean.className = 'ds-muted';
    clean.textContent = tx('clean', lang);
    review.append(clean);
  } else {
    missed.forEach((slug) => {
      const law = lawBySlug(slug);
      if (!law) return;
      const link = document.createElement('a');
      link.className = 'ds-unit';
      link.href = pathFor(lang, { name: 'law', slug });
      const name = document.createElement('div');
      name.className = 'ds-unit__title ds-arrow';
      name.textContent = law.name[lang];
      link.append(name);
      review.append(link);
    });
  }
  main.append(review);

  const figure = document.createElement('figure');
  figure.className = 'ux-result-card';
  const status = document.createElement('p');
  status.className = 'ux-demo-hint';
  status.textContent = tx('drawing', lang);
  const image = document.createElement('img');
  image.width = 1200;
  image.height = 630;
  image.alt = `${tx('cardAlt', lang)}: ${score}/8, ${title}`;
  image.hidden = true;
  figure.append(status, image);
  main.append(figure);

  const actions = document.createElement('div');
  actions.className = 'ux-actions';
  const download = document.createElement('button');
  download.type = 'button';
  download.className = 'ds-action ds-arrow';
  download.textContent = tx('download', lang);
  download.disabled = true;
  const share = document.createElement('a');
  share.className = 'ds-textbutton';
  share.target = '_blank';
  share.rel = 'noopener noreferrer';
  share.href = xIntent(lang, score, title);
  share.textContent = tx('shareX', lang);
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'ds-textbutton';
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
