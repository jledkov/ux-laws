import { demoHint, tx } from './i18n';
import { onLeave } from './lifecycle';
import type { Lang } from './types';

type Mode = 'before' | 'after';
type Draw = (stage: HTMLElement, mode: Mode, lang: Lang) => (() => void) | void;

const demos: Record<string, Draw> = {
  fitts: drawFitts,
  hick: drawHick,
  miller: drawMiller,
  jakob: drawJakob,
  doherty: drawDoherty,
  tesler: drawTesler,
  'peak-end': drawPeak,
  aesthetic: drawAesthetic,
  'von-restorff': drawRestorff,
  'goal-gradient': drawGradient,
};

export function mountDemo(id: string, host: HTMLElement, lang: Lang, interactive: boolean): void {
  const draw = demos[id];
  host.replaceChildren();
  if (!draw) return;

  const stage = document.createElement('div');
  stage.className = 'ux-stage';
  host.append(stage);

  let mode: Mode = 'before';
  let stop = () => {};

  const apply = () => {
    stop();
    stop = () => {};
    stage.replaceChildren();
    stage.dataset.mode = mode;
    if (interactive) {
      const hint = demoHint[id]?.[lang] ?? '';
      stage.removeAttribute('aria-hidden');
      stage.inert = false;
      stage.setAttribute('aria-label', `${hint} ${tx(mode, lang)}`);
    } else {
      stage.setAttribute('aria-hidden', 'true');
      stage.inert = true;
    }
    const extra = draw(stage, mode, lang);
    if (extra) stop = extra;
  };

  apply();
  onLeave(() => stop());

  if (!interactive) return;

  const hint = document.createElement('p');
  hint.className = 'ux-demo-hint';
  hint.textContent = demoHint[id]?.[lang] ?? '';

  const group = document.createElement('div');
  group.className = 'ds-toggle ux-demo-toggle';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', tx('demoLabel', lang));

  const buttons: Record<Mode, HTMLButtonElement> = {
    before: radio('before'),
    after: radio('after'),
  };

  function radio(value: Mode): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.textContent = tx(value, lang);
    button.addEventListener('click', () => setMode(value));
    return button;
  }

  function setMode(next: Mode) {
    mode = next;
    sync();
    apply();
  }

  function sync() {
    (['before', 'after'] as const).forEach((value) => {
      const on = value === mode;
      buttons[value].setAttribute('aria-checked', on ? 'true' : 'false');
      buttons[value].tabIndex = on ? 0 : -1;
    });
  }

  group.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const next: Mode = mode === 'before' ? 'after' : 'before';
    setMode(next);
    buttons[next].focus();
  });

  sync();
  group.append(buttons.before, buttons.after);
  host.append(hint, group);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function drawFitts(stage: HTMLElement, mode: Mode, lang: Lang) {
  const phone = el('div', 'ux-phone');
  if (mode === 'before') {
    phone.append(el('div', 'ux-fitts-far', 'OK'));
  } else {
    phone.append(el('div', 'ux-fitts-near', lang === 'ru' ? 'Дальше' : 'Continue'));
  }
  phone.append(el('div', 'ux-thumb'));
  stage.append(phone);
}

function drawHick(stage: HTMLElement, mode: Mode, lang: Lang) {
  if (mode === 'before') {
    const items = lang === 'ru'
      ? ['Профиль', 'Пароль', 'План', 'Чеки', 'Карты', 'Адреса', 'Заказы', 'Возвраты', 'Помощь', 'Чат', 'Статус', 'О нас']
      : ['Profile', 'Password', 'Plan', 'Receipts', 'Cards', 'Addresses', 'Orders', 'Returns', 'Help', 'Chat', 'Status', 'About'];
    const list = el('ul', 'ux-menu');
    items.forEach((item) => list.append(el('li', '', item)));
    stage.append(list);
    return;
  }
  const groups = lang === 'ru'
    ? [
        ['Аккаунт', 'Профиль, пароль, план'],
        ['Оплата', 'Чеки, карты, адреса'],
        ['Заказы', 'Заказы и возвраты'],
        ['Помощь', 'Чат, статус, о нас'],
      ]
    : [
        ['Account', 'Profile, password, plan'],
        ['Billing', 'Receipts, cards, addresses'],
        ['Orders', 'Orders and returns'],
        ['Help', 'Chat, status, about'],
      ];
  const list = el('ul', 'ux-groups');
  groups.forEach(([title, meta]) => {
    const item = el('li', 'ux-group');
    item.append(el('strong', '', title), el('span', '', meta));
    list.append(item);
  });
  stage.append(list);
}

function drawMiller(stage: HTMLElement, mode: Mode) {
  if (mode === 'before') {
    stage.append(el('p', 'ux-code', '4532015112830366'));
    return;
  }
  const row = el('p', 'ux-code ux-code--chunk');
  ['4532', '0151', '1283', '0366'].forEach((part) => row.append(el('span', '', part)));
  stage.append(row);
}

function drawJakob(stage: HTMLElement, mode: Mode, lang: Lang) {
  const bar = el('div', `ux-shopbar ux-shopbar--${mode}`);
  const logo = el('span', 'ux-shopbar__logo', lang === 'ru' ? 'Магазин' : 'Shop');
  const cart = el('span', 'ux-shopbar__cart', lang === 'ru' ? 'Корзина' : 'Cart');
  if (mode === 'before') bar.append(cart, logo);
  else bar.append(logo, cart);
  stage.append(bar);
}

function drawDoherty(stage: HTMLElement, mode: Mode, lang: Lang) {
  const button = el('button', 'ux-pay', lang === 'ru' ? 'Оплатить' : 'Pay') as HTMLButtonElement;
  button.type = 'button';
  const status = el('p', 'ux-pay-status', lang === 'ru' ? 'Нажмите кнопку.' : 'Press the button.');
  let timer = 0;
  button.addEventListener('click', () => {
    window.clearTimeout(timer);
    if (mode === 'before') {
      button.disabled = true;
      status.textContent = lang === 'ru' ? 'Тишина…' : 'Silence…';
      timer = window.setTimeout(() => {
        button.disabled = false;
        button.textContent = lang === 'ru' ? 'Готово' : 'Done';
        status.textContent = lang === 'ru'
          ? 'Ответ через 1,5 с, без промежуточного состояния.'
          : 'Answered after 1.5s, with no in-between state.';
      }, 1500);
      return;
    }
    button.classList.add('is-done');
    button.textContent = lang === 'ru' ? 'Оплачено' : 'Paid';
    status.textContent = lang === 'ru' ? 'Мгновенное оптимистичное состояние.' : 'Instant optimistic state.';
    timer = window.setTimeout(() => {
      status.textContent = lang === 'ru' ? 'Сервер подтвердил чуть позже.' : 'The server confirmed a moment later.';
    }, 700);
  });
  stage.append(button, status);
  return () => window.clearTimeout(timer);
}

function drawTesler(stage: HTMLElement, mode: Mode, lang: Lang) {
  if (mode === 'before') {
    const fields = lang === 'ru'
      ? ['Страна', 'Регион', 'Город', 'Улица', 'Дом', 'Квартира', 'Индекс', 'Телефон']
      : ['Country', 'Region', 'City', 'Street', 'Building', 'Apartment', 'Postal code', 'Phone'];
    const list = el('ul', 'ux-fields');
    fields.forEach((name) => {
      const item = el('li', 'ux-field');
      item.append(el('span', '', name), el('span', 'ux-field__box'));
      list.append(item);
    });
    stage.append(list);
    return;
  }

  const label = el('label', 'ux-zip');
  label.append(el('span', '', lang === 'ru' ? 'Индекс' : 'Postal code'));
  const input = document.createElement('input');
  input.inputMode = 'numeric';
  input.maxLength = 6;
  input.autocomplete = 'postal-code';
  input.spellcheck = false;
  input.setAttribute('aria-describedby', 'zip-out');
  label.append(input);
  const out = el('p', 'ux-zip-out');
  out.id = 'zip-out';
  let timer = 0;
  const known: Record<string, { en: string; ru: string }> = {
    '101000': { en: 'Moscow, Tverskaya st.', ru: 'Москва, ул. Тверская' },
    '190000': { en: 'Saint Petersburg, Nevsky pr.', ru: 'Санкт-Петербург, Невский пр.' },
  };
  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    const digits = input.value.replace(/\D/g, '').slice(0, 6);
    if (input.value !== digits) input.value = digits;
    out.textContent = '';
    if (digits.length < 6) return;
    timer = window.setTimeout(() => {
      const hit = known[digits];
      const place = hit ? hit[lang] : (lang === 'ru' ? 'Город по этому индексу' : 'A city from this code');
      out.textContent = lang === 'ru' ? `Нашли сами: ${place}` : `Resolved: ${place}`;
    }, 280);
  });
  stage.append(label, out);
  return () => window.clearTimeout(timer);
}

function drawPeak(stage: HTMLElement, mode: Mode, lang: Lang) {
  if (mode === 'before') {
    stage.append(el('div', 'ux-ending ux-ending--dry', lang === 'ru' ? 'Готово' : 'Done'));
    return;
  }
  const panel = el('div', 'ux-ending ux-ending--vivid');
  panel.append(
    el('p', 'ux-ending__mark', '✓'),
    el('p', 'ux-ending__title', lang === 'ru' ? 'Вы внутри' : "You're in"),
    el('p', 'ux-ending__sub', lang === 'ru' ? 'Тариф уже работает' : 'The plan is active'),
  );
  stage.append(panel);
}

function drawAesthetic(stage: HTMLElement, mode: Mode, lang: Lang) {
  const card = el('article', mode === 'before' ? 'ux-pass ux-pass--raw' : 'ux-pass ux-pass--done');
  card.append(
    el('p', 'ux-pass__name', lang === 'ru' ? 'Дневной билет' : 'Day pass'),
    el('p', 'ux-pass__price', lang === 'ru' ? '900 ₽' : '$12'),
    el('p', 'ux-pass__meta', lang === 'ru' ? 'Сегодня · бассейн в центре' : 'Valid today · downtown pool'),
    el('span', 'ux-pass__btn', lang === 'ru' ? 'Забронировать' : 'Book'),
  );
  stage.append(card);
}

function drawRestorff(stage: HTMLElement, mode: Mode, lang: Lang) {
  const labels = lang === 'ru' ? ['Сохранить', 'Удалить', 'Опубликовать'] : ['Save', 'Delete', 'Publish'];
  const row = el('div', mode === 'before' ? 'ux-trio ux-trio--same' : 'ux-trio ux-trio--one');
  labels.forEach((label, index) => {
    const primary = mode === 'after' && index === 2;
    row.append(el('span', primary ? 'ux-trio__btn is-primary' : 'ux-trio__btn', label));
  });
  stage.append(row);
}

function drawGradient(stage: HTMLElement, mode: Mode, lang: Lang) {
  const wrap = el('div', 'ux-goal');
  const top = el('div', 'ux-goal__top');
  const count = mode === 'before' ? '0/10' : '2/12';
  top.append(
    el('span', '', lang === 'ru' ? 'Штампы' : 'Stamps'),
    el('span', '', count),
  );
  const track = el('div', 'ux-goal__track');
  const fill = el('div', 'ux-goal__fill');
  fill.style.width = mode === 'before' ? '0%' : '16.7%';
  track.append(fill);
  track.setAttribute('role', 'img');
  track.setAttribute(
    'aria-label',
    mode === 'before'
      ? (lang === 'ru' ? 'Прогресс 0 из 10' : 'Progress 0 of 10')
      : (lang === 'ru' ? 'Прогресс 2 из 12, уже есть фора' : 'Progress 2 of 12, with a head start'),
  );
  wrap.append(top, track);
  stage.append(wrap);
}
