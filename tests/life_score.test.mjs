// K-Line Diary scoring: the user just talks, the AI only labels, fixed weights do the scoring. Diary and chart are made up.
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdtemp, readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scoreItem, scoreBar, scoreDays, scoreYears } from '../scripts/life_score.mjs';
import { addEntry, addYear, tagEntry, readLog, checkEntry, checkYear } from '../scripts/life_log.mjs';
import { logDays, logYears } from '../scripts/kline_build.mjs';
import { packKline } from '../scripts/kline_pack.mjs';

const T = (date, feel, size, more = {}) => ({ date, what: 'made-up event', tagged: true, feel, size, ...more });
const tmp = () => mkdtemp(join(tmpdir(), 'xj-score-'));

test('one event: good sits above 50, bad below, by size; nothing good or bad gives no score', () => {
  assert.deepEqual([['good', 'small'], ['good', 'medium'], ['good', 'big'], ['bad', 'small'], ['bad', 'medium'], ['bad', 'big']].map(([a, b]) => scoreItem({ feel: a, size: b })), [58, 66, 78, 42, 34, 22]);
  assert.equal(scoreItem({ feel: '', size: '' }), null);
});

test('one day: close is the average with one extra 50, high and low are the best and the worst event, open is the last logged close', () => {
  assert.deepEqual(scoreBar([T('', 'good', 'big'), T('', 'bad', 'small')], 46), { open: 46, high: 78, low: 42, close: 56.7, count: 2 });
  const d = scoreDays([T('2026-12-01', 'good', 'medium'), T('2026-12-04', 'bad', 'small'), T('2026-12-05', '', '')]);
  assert.deepEqual(d.map((x) => [x.date, x.open, x.close]), [['2026-12-01', 50, 58], ['2026-12-04', 58, 46], ['2026-12-05', 46, 50]]);   // unlogged days stay empty
  assert.equal(scoreDays([{ date: '2026-12-01', what: 'older entry without labels' }]).length, 0);
  assert.equal(scoreDays([T('2026-12-01', 'good', 'medium'), T('2026-12-04', 'bad', 'small')], { from: '2026-12-03' })[0].open, 58);   // a partial range still opens at the last logged close
});

test('labels are checked: a size without good or bad, a good day without a size, an unknown word are all refused', () => {
  for (const t of [{ feel: 'good' }, { feel: 'none', size: 'big' }, { size: 'big' }, { feel: 'great', size: 'big' }, { feel: 'good', size: 'big', when: 'midnight' }])
    assert.throws(() => checkEntry({ date: '2026-12-01', what: 'made-up event', ...t }), /LOG_ENTRY_INVALID/, JSON.stringify(t));
  assert.equal(checkEntry({ date: '2026-12-01', what: 'made-up event' }).tagged, undefined);
  for (const y of [{ short: 'a label that is too long', feel: 'good', size: 'big' }, { short: 'moved shop', feel: 'none' }, { short: '', feel: 'good', size: 'big' }])
    assert.throws(() => checkYear({ year: 2018, what: 'made-up event', ...y }), /LOG_ENTRY_INVALID/, JSON.stringify(y));
});

test('he says the label is off: tag changes that one file only, keeps his words, stays private, leaves nothing behind', async () => {
  const d = await tmp(), dir = join(d, 'diary');
  const id = await addEntry(dir, { date: '2026-12-12', what: 'The flowers arrived early', feel: 'good', size: 'big', when: 'morning' });
  await tagEntry(dir, id, { feel: 'good', size: 'medium' });
  const e = (await readLog(dir)).entries[0];
  assert.deepEqual([e.what, e.feel, e.size, e.when], ['The flowers arrived early', 'good', 'medium', 'morning']);
  assert.deepEqual(await readdir(dir), [id + '.json']);
  if (process.platform !== 'win32') assert.equal((await stat(join(dir, id + '.json'))).mode & 0o777, 0o600);
  await assert.rejects(tagEntry(dir, id, { feel: 'good', size: 'huge' }), /LOG_ENTRY_INVALID/);
  assert.equal((await readLog(dir)).entries[0].size, 'medium');
});

test('years he talked about become one point per year with his own short words, and reach the page only when he logged some', async () => {
  const d = await tmp(), dir = join(d, 'diary');
  await addYear(dir, { year: 2018, what: 'Lost a lot in the first year', short: 'rough start', feel: 'bad', size: 'big' });
  await addEntry(dir, { date: '2026-12-12', what: 'The flowers arrived early', feel: 'good', size: 'big' });
  const L = await readLog(dir), Y = logYears(L), D = logDays(L);
  assert.deepEqual(Y, [{ 年: 2018, 收: 36, 短: 'rough start', 说: ['Lost a lot in the first year'] }]);
  assert.deepEqual(Object.values(D).map((x) => [x.分, x.大]), [[[50, 78, 50, 64], 1]]);
  assert.equal(Object.values(logDays({ entries: [T('2026-12-13', 'good', 'medium')] }))[0].大, undefined);   // the dot marks big days only
  assert.equal(L.entries.length, 1);   // years stay out of the daily list
  const src = JSON.parse(readFileSync(new URL('./fixtures/kline_life_slice.json', import.meta.url), 'utf8'));
  const cfg = { title: 't', symbol: 's', foot: 'f', lockFine: false, lockSec: false };
  assert.match(packKline(src, { ...cfg, log: D, logY: Y }).html, /"LOGY":\[\{"年":2018/);
  assert.doesNotMatch(packKline(src, cfg).html, /"LOGY":/);
  assert.equal(logYears({ years: [] }), null);
  assert.equal(scoreYears([{ year: 2018, what: 'x', short: 'x', feel: 'good', size: 'big' }, { year: 2018, what: 'y', short: 'y', feel: 'bad', size: 'big' }])[0].close, 50);
});
