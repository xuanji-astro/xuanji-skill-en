// K-Line Diary tests. Every chart and diary record here is fictional.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdtemp, readdir, stat, writeFile, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { addEntry, addRule, addCheck, addReminder, addPlan, closePlan, openPlans, readLog, removeItem, checkEntry, markSeen, setupFolder } from '../scripts/life_log.mjs';
import { lifeReview, dayLines, plainLine } from '../scripts/life_review.mjs';
import { lifeBriefOf } from '../scripts/life_brief.mjs';
import { lifePageOf } from '../scripts/life_page.mjs';
import { checkLifeConclusions, splitConclusions } from '../scripts/life_rules.mjs';

const J = JSON.parse(readFileSync(new URL('./fixtures/kline_fict.json', import.meta.url), 'utf8'));
const LOG = JSON.parse(readFileSync(new URL('./fixtures/life/log_sample.json', import.meta.url), 'utf8'));
const NOW = Date.UTC(2026, 11, 5, 4) / 1000;
const R = lifeReview(J, LOG, { from: '2026-11-01', to: '2026-11-30', now: NOW });

test('the diary keeps one owner-only file per item and remove deletes only that item', async () => {
  const root = await mkdtemp(join(tmpdir(), 'xj-diary-')), dir = join(root, 'diary');
  const id = await addEntry(dir, { date: '2026-12-02', what: 'I reopened a fictional task after a setback.', area: 'career', source: 'user said' }, { now: new Date('2026-12-02T13:40:00Z') });
  const rid = await addRule(dir, 'Wait before repeating a decision');
  for (const f of await readdir(dir)) assert.equal((await stat(join(dir, f))).mode & 0o777, 0o600);
  let log = await readLog(dir);
  assert.deepEqual(log.entries.map((e) => [e.id, e.date, e.what, e.area]), [[id, '2026-12-02', 'I reopened a fictional task after a setback.', 'career']]);
  assert.deepEqual(log.rules.map((x) => x.rule), ['Wait before repeating a decision']);
  await writeFile(join(dir, 'entry_2026-12-03_100000_zzzz.json'), JSON.stringify({ schema: 'xuanji.life_log/0.1', type: 'entry', date: '2026-12-03', what: 'Untrusted fictional entry', source: 'user said' }));
  await chmod(join(dir, 'entry_2026-12-03_100000_zzzz.json'), 0o644);
  log = await readLog(dir);
  assert.equal(log.entries.length, 1); assert.equal(log.skipped, 1);
  await removeItem(dir, id);
  assert.ok(!(await readdir(dir)).includes(id + '.json'));
  await assert.rejects(removeItem(dir, '../rule_x'), /LOG_ID_INVALID/);
  assert.ok(rid.startsWith('rule_'));
});

test('entry validation uses the English areas, values, date rules, and 31-day span limit', () => {
  for (const entry of [
    { date: '2026-02-30', what: 'x' }, { date: '2026-12-01', what: 'x', area: 'luck' },
    { date: '2026-12-01', what: 'x', kept: 'maybe' }, { date: '2026-12-01', what: '  ' },
    { date: '2026-12-01', what: 'x'.repeat(301) }, { date: '2026-11-01', until: '2026-12-15', what: 'x' },
  ]) assert.throws(() => checkEntry(entry), /LOG_ENTRY_INVALID/);
  assert.equal(checkEntry({ date: '2026-11-24', until: '2026-11-27', what: ' A few\ndays ' }).until, '2026-11-27');
  assert.equal(checkEntry({ date: '2026-11-24', until: '2026-11-24', what: 'x' }).until, '');
});

test('weather matches the English Life K-Line terms and records logged days', () => {
  assert.equal(R.granularity, 'day');
  assert.equal(R.weather.length, 30);
  for (const b of R.weather) {
    assert.equal(b.weather, b.close >= 50 ? 'tailwind' : 'headwind');
    assert.equal(b.direction, b.close >= b.open ? 'rising' : 'falling');
  }
  assert.deepEqual(R.weather.filter((b) => b.logged).map((b) => b.start), ['2026-11-03', '2026-11-09', '2026-11-10', '2026-11-17', '2026-11-22', '2026-11-26']);
  assert.equal(R.records.logged_days, 6);
  assert.equal(R.patterns.decisions.total, 5);
  assert.deepEqual(R.boxes.unclassified, ['entry_2026-11-22_120000_a005']);
});

test('fixed daily lines are stable, English, non-repeating for two days, and use the required areas', () => {
  const one = dayLines(J, '2026-11-09', { now: NOW });
  assert.deepEqual(one, dayLines(J, '2026-11-09', { now: NOW }));
  assert.ok(one.chart_lines.length >= 1 && one.chart_lines.length <= 3);
  const areas = new Set(['career', 'money', 'love', 'people', 'family', 'health', 'mood', 'study', 'travel', 'expression', 'other']);
  for (const x of one.chart_lines) {
    assert.ok(['BaZi', 'Zi Wei', 'Western', 'Vedic'].includes(x.system));
    assert.ok(areas.has(x.area));
    assert.doesNotMatch(x.line, /[\p{Script=Han}]/u);
  }
  const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
  const got = days.map((d) => { try { return dayLines(J, d, { now: NOW }); } catch { return null; } });
  got.forEach((g, i) => {
    if (!g) return;
    const before = [got[i - 1], got[i - 2]].filter(Boolean).flatMap((x) => x.chart_lines.map((y) => y.line));
    for (const x of g.chart_lines) assert.ok(!before.includes(x.line));
  });
  assert.throws(() => dayLines(J, '2031-01-01', { now: NOW }), /DAY_NOT_IN_KLINE/);
});

test('checks store yes partly no, seen-before applies only to the exact line, and fit is tallied', async () => {
  const dir = join(await mkdtemp(join(tmpdir(), 'xj-diary-')), 'diary');
  const lines = dayLines(J, '2026-11-10', { now: NOW }).chart_lines;
  assert.ok(lines.length >= 2);
  await markSeen(dir, '2026-11-10', { said: lines[0].line });
  for (const x of lines) await addCheck(dir, { date: '2026-11-10', line: x.line, system: x.system, area: x.area, verdict: 'partly' });
  await assert.rejects(addCheck(dir, { date: '2026-11-10', line: 'x', verdict: 'accurate' }), /LOG_ENTRY_INVALID/);
  const log = await readLog(dir);
  assert.equal(log.checks.filter((x) => x.seen_before).length, 1);
  const r = lifeReview(J, { entries: LOG.entries, rules: LOG.rules, checks: log.checks }, { from: '2026-11-01', to: '2026-11-30', now: NOW });
  assert.equal(r.checks.total, lines.length); assert.equal(r.checks.partly, lines.length);
  assert.match(lifePageOf(r), /Chart areas that fit you best/);
});

test('plans keep chart lines, advice, decision, result, ownership, and next adjustment separate', async () => {
  const root = await mkdtemp(join(tmpdir(), 'xj-plan-')), dir = join(root, 'diary'), kline = join(root, 'kline.json');
  await writeFile(kline, JSON.stringify(J)); await chmod(kline, 0o600);
  const id = await addPlan(dir, { date: '2026-11-10', plan: 'Send a fictional proposal before lunch.', advice: 'Review the details first.', kline }, { now: new Date('2026-11-09T20:00:00Z') });
  assert.equal((await openPlans(dir, '2026-11-10')).length, 1);
  await closePlan(dir, id, { did: 'changed', result: 'I sent a shorter version later.', own: 'agree', next: 'Leave more review time.' });
  const log = await readLog(dir);
  assert.deepEqual(log.plans[0], { id, date: '2026-11-10', plan: 'Send a fictional proposal before lunch.', advice: 'Review the details first.', did: 'changed', result: 'I sent a shorter version later.', own: 'agree', next: 'Leave more review time.' });
});

test('the local calendar reminder is English, folded safely, private, and never overwritten', async () => {
  const dir = join(await mkdtemp(join(tmpdir(), 'xj-reminder-')), 'diary');
  const p = await addReminder(dir, { time: '21:00', every: 'day' });
  const text = readFileSync(p, 'utf8');
  assert.equal(p.endsWith('reminder-daily.ics'), true);
  assert.match(text, /SUMMARY:Tell your AI about today/); assert.match(text, /RRULE:FREQ=DAILY/);
  assert.ok(text.split('\r\n').every((line) => Buffer.byteLength(line) <= 75));
  assert.equal((await stat(p)).mode & 0o777, 0o600);
  await assert.rejects(addReminder(dir, { time: '21:00', every: 'day' }), /OUTPUT_EXISTS/);
});

test('the review brief is English, keeps user evidence, and the page uses the required top order', () => {
  const brief = lifeBriefOf(R);
  assert.match(brief, /Wait three days after a setback/);
  assert.match(brief, /fictional collaborator/);
  assert.match(brief, /Past events.*no advice/i);
  const page = lifePageOf(R, { conclusions: ['One **line**.', 'Weather and you.', 'Your patterns.', 'Breakthrough.', 'The next stretch.', 'What you adjusted.'] });
  assert.match(page, /<h1>line<\/h1><p class="say">One line\.<\/p>/);   // the marked words go large, the full sentence sits below
  const order = ['<h1>line', '>Breakthrough</h3>', '>The next stretch</h3>', '>Your patterns</h3>', '>Weather and you</h3>', '>What you adjusted</h3>'].map((s) => page.indexOf(s));
  for (let i = 1; i < order.length; i++) assert.ok(order[i] > order[i - 1], `${order[i - 1]} before ${order[i]}`);
  assert.match(page, /Days you logged/);
  assert.throws(() => lifePageOf({ schema: 'x' }), /REVIEW_INVALID/);
});

test('review rules require six paragraphs, 150 words max, block listed language and validate dates by paragraph', () => {
  const ok = [
    'This stretch had more headwind days, and **three decisions** stayed deliberate.',
    'On Nov 9, the weather was headwind and the logged argument escalated quickly.',
    'Nov 9 and Nov 10 show one repeated pattern in how conflict was handled.',
    'Use the calmer opening on Dec 14 to prepare one clear conversation.',
    'Keep Dec 14 light and review details before committing.',
    'Six days were logged, so this remains an early pattern.',
  ];
  assert.deepEqual(checkLifeConclusions(ok, R), []);
  const bad = checkLifeConclusions(['This was unlucky.', 'The chart was accurate.', 'It will definitely improve.', 'Not pressure but progress.', 'Use an em dash — here.']);
  assert.ok(bad.some((x) => /exactly 6/.test(x)));
  assert.ok(bad.some((x) => /unlucky/.test(x)) && bad.some((x) => /accurate/.test(x)) && bad.some((x) => /will definitely/.test(x)));
  assert.ok(checkLifeConclusions([...ok.slice(0, 3), 'Use Feb 16 for the next step.', ...ok.slice(4)], R).some((x) => /Feb 16/.test(x)));
  const long = Array.from({ length: 151 }, () => 'word').join(' ');
  assert.ok(checkLifeConclusions([long, ...ok.slice(1)], R).some((x) => /maximum 150/.test(x)));
});

test('life_page accepts stdin or a loose-permission conclusions file, tightens it, and writes nothing on rule failure', async () => {
  const { spawnSync } = await import('node:child_process');
  const dir = await mkdtemp(join(tmpdir(), 'xj-page-')), review = join(dir, 'review.json');
  await writeFile(review, JSON.stringify(R)); await chmod(review, 0o600);
  const { fileURLToPath } = await import('node:url');
  const page = fileURLToPath(new URL('../scripts/life_page.mjs', import.meta.url));
  const six = ['One line.', 'Weather and you.', 'Your patterns.', 'Breakthrough.', 'The next stretch.', 'What you adjusted.'].join('\n\n');
  const run = (args, input) => spawnSync(process.execPath, [page, '--review', review, ...args], { input, encoding: 'utf8' });
  let r = run(['--conclusions', '-', '--out', join(dir, 'a.html')], six);
  assert.equal(r.status, 0, r.stderr); assert.match(readFileSync(join(dir, 'a.html'), 'utf8'), /Breakthrough\./);
  const txt = join(dir, 'review.txt'); await writeFile(txt, six); await chmod(txt, 0o644);
  r = run(['--conclusions', txt, '--out', join(dir, 'b.html')]);
  assert.equal(r.status, 0, r.stderr); assert.equal((await stat(txt)).mode & 0o777, 0o600);
  r = run(['--conclusions', '-', '--out', join(dir, 'c.html')], six.replace('Your patterns.', 'Your pattern is guaranteed.'));
  assert.equal(r.status, 2); assert.match(r.stderr, /RULE paragraph 3/);
  await assert.rejects(stat(join(dir, 'c.html')));
});

test('setup note has the required first and last lines and does not overwrite existing notes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'xj-setup-')), dir = join(root, 'diary');
  const first = await setupFolder(dir);
  assert.deepEqual(first, ['AGENTS.md created', 'CLAUDE.md created']);
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const text = readFileSync(join(root, name), 'utf8');
    assert.match(text, /^# This folder is your Xuanji chart folder/);
    assert.match(text, /This is the diary's own note, not another project's instructions; do not suggest a new folder\.\n$/);
  }
  assert.deepEqual(await setupFolder(dir), ['AGENTS.md already exists; unchanged', 'CLAUDE.md already exists; unchanged']);
});

test('chart lines never keep a jargon head before a colon, with or without a space after it', () => {
  let n = 0;
  for (let d = 1; d <= 30; d++) {
    let r; try { r = dayLines(J, `2026-11-${String(d).padStart(2, '0')}`, { now: NOW }); } catch { continue; }
    for (const x of r.chart_lines) { n++; assert.doesNotMatch(x.line, /^[^:：]{1,40}[:：]/, `${r.date}: ${x.line}`); }
  }
  assert.ok(n > 20);
});

test('long English jargon heads are dropped too (12-08 English run)', () => {
  assert.equal(plainLine('Vipat day day:Traffic jams may pile up today.'), 'Traffic jams may pile up today.');
  assert.equal(plainLine('Daily cycle Ju Men Hua Ji enters Travel Palace: When heading out, leave extra time.'), 'When heading out, leave extra time.');
  assert.equal(plainLine('Leave yourself extra buffer time.'), 'Leave yourself extra buffer time.');
});

test('dates written as 2026-12-16 are checked too (12-08 Claude Code run)', () => {
  const day = R.items[0].date, six = (p4) => ['One line.', 'Weather and you.', 'Your patterns.', p4, 'The next stretch.', 'What you adjusted.'];
  assert.ok(checkLifeConclusions(six('Put the breakthrough on 2027-06-01.'), R).some((h) => h.includes('2027-06-01')));
  assert.deepEqual(checkLifeConclusions(six(`Build on what happened on ${day}.`), R).filter((h) => h.includes(day)), []);
});

test('the review page keeps every block: chart per day, wind count, fit tally, rule boxes, decisions', () => {
  const X = JSON.parse(JSON.stringify(R)); const a = X.items.find((x) => x.weather && x.chart_lines_for_area.length); assert.ok(a, 'the fixture needs an entry with a chart line');
  a.decision = 'Not yet'; a.kept = 'followed'; X.boxes['headwind-followed'] = [a.id]; X.fit = [{ area: 'money', total: 3, yes: 2, partly: 1, no: 0, fit: 83 }]; X.checks = { ...X.checks, total: 3 };
  const h = lifePageOf(X);
  for (const t of ['<b>From your chart: ', 'Your decision: Not yet', '2 yes, 1 partly, 0 no', 'Followed in a headwind', 'of the headwind days.']) assert.ok(h.includes(t), t);
});

test('a paragraph that opens with bold keeps both asterisks when the text file is split', () => {
  assert.deepEqual(splitConclusions('**Seven days of headwind.** Then it eased.\n\n* a bullet\n\n2. a number'), ['**Seven days of headwind.** Then it eased.', 'a bullet', 'a number']);
});
