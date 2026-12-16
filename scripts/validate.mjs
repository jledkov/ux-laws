import laws from '../src/data/laws.json' with { type: 'json' };
import situations from '../src/data/situations.json' with { type: 'json' };
import quiz from '../src/data/quiz.json' with { type: 'json' };

const errors = [];
const fail = (message) => errors.push(message);
const slugs = new Set(laws.map((law) => law.slug));
const demos = new Set([
  'fitts', 'hick', 'miller', 'jakob', 'doherty', 'tesler',
  'peak-end', 'aesthetic', 'von-restorff', 'goal-gradient',
]);

if (laws.length !== 10) fail(`expected 10 laws, got ${laws.length}`);
for (const law of laws) {
  if (!law.slug || !slugs.has(law.slug)) fail(`bad slug ${law.slug}`);
  for (const key of ['name', 'summary', 'details']) {
    if (!law[key]?.en || !law[key]?.ru) fail(`${law.slug} missing ${key}`);
  }
  if (!Array.isArray(law.phrases) || law.phrases.length < 2) fail(`${law.slug} needs 2 phrases`);
  const tones = new Set(law.phrases.map((phrase) => phrase.tone));
  if (!tones.has('soft') || !tones.has('firm')) fail(`${law.slug} needs soft and firm`);
  for (const phrase of law.phrases) {
    if (!phrase.en || !phrase.ru) fail(`${law.slug} phrase missing a language`);
  }
  if (!demos.has(law.demo)) fail(`${law.slug} demo ${law.demo} is not registered`);
  if (!Array.isArray(law.related) || law.related.length !== 2) fail(`${law.slug} needs 2 related laws`);
  for (const related of law.related ?? []) {
    if (!slugs.has(related) || related === law.slug) fail(`${law.slug} related ${related}`);
  }
  if (!/^https:\/\//.test(law.source)) fail(`${law.slug} source`);
}

if (situations.length < 20) fail(`expected at least 20 situations, got ${situations.length}`);
const ids = new Set();
for (const situation of situations) {
  if (ids.has(situation.id)) fail(`duplicate situation ${situation.id}`);
  ids.add(situation.id);
  if (!slugs.has(situation.law)) fail(`${situation.id} law`);
  const law = laws.find((item) => item.slug === situation.law);
  if (!law || situation.phraseIndex < 0 || situation.phraseIndex >= law.phrases.length) {
    fail(`${situation.id} phraseIndex`);
  }
  for (const lang of ['en', 'ru']) {
    if (!situation.text?.[lang]) fail(`${situation.id} text ${lang}`);
    if (!situation.keywords?.[lang]?.length) fail(`${situation.id} keywords ${lang}`);
  }
}

if (quiz.length < 12) fail(`quiz pool ${quiz.length} < 12`);
const answers = new Set();
for (const question of quiz) {
  if (!question.prompt?.en || !question.prompt?.ru) fail(`${question.id} prompt`);
  if (!question.explain?.en || !question.explain?.ru) fail(`${question.id} explain`);
  if (!Array.isArray(question.options) || question.options.length !== 4) fail(`${question.id} options`);
  if (!question.options.includes(question.answer)) fail(`${question.id} answer not in options`);
  for (const option of question.options) {
    if (!slugs.has(option)) fail(`${question.id} option ${option}`);
  }
  if (question.demo && !demos.has(question.demo)) fail(`${question.id} demo`);
  answers.add(question.answer);
}
for (const slug of slugs) {
  if (!answers.has(slug)) fail(`no quiz question answers ${slug}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`data ok: ${laws.length} laws, ${situations.length} situations, ${quiz.length} questions`);
