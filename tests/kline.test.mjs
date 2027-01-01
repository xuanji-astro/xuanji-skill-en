// Life K-Line: page packing, bar selection, reading validation, and CLI build
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, existsSync, statSync, openSync, writeSync, closeSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packKline, checkKline, packCore, assets } from '../scripts/kline_pack.mjs';
import { pickBars, pageContext } from '../scripts/kline_vm.mjs';
import { checkEntry, mend, singles } from '../scripts/kline_rules.mjs';
import { briefOf, PARTS } from '../scripts/kline_brief.mjs';
import { main as build, readParts } from '../scripts/kline_build.mjs';
import { validate, callAPI } from '../scripts/client.mjs';
import { found, main as checkReport } from '../scripts/check_report.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const J0 = JSON.parse(readFileSync(join(HERE, 'fixtures/kline_fict.json'), 'utf8'));
const REQ = { date: '1996-05-20', time: '10:55', city: '浙江省杭州市西湖区', gender: 'female', time_source: 'family_clear', tz: 'Asia/Shanghai' };
const NOW = Date.UTC(2026, 11, 3, 4, 0, 0) / 1000;   // 2026-12-03 noon (Asia/Shanghai)
const J = () => JSON.parse(JSON.stringify(J0));
const priv = (p, text) => { const fd = openSync(p, 'wx', 0o600); writeSync(fd, text); closeSync(fd); };

test('checkKline: rejects missing fields, unknown birth time, and wrong schema', () => {
  assert.equal(checkKline(J()), null);
  assert.equal(checkKline({ ...J(), schema: 'xuanji.kline/0.1' }), 'KLINE_INVALID');
  assert.equal(checkKline({ schema: 'xuanji.kline/0.2', status: 'time_unknown' }), 'KLINE_TIME_UNKNOWN');
  const j = J(); j.fine.bars.D = []; assert.equal(checkKline(j), 'KLINE_INVALID');
});

test('packKline: replaces placeholders, inlines chart library, honors locks, and strips birth details', () => {
  const { html, DATA } = packKline(J(), { lockFine: true, symbol: 'My Life' });
  assert.ok(!/%%(TITLE|SYMBOL|SUB|FOOT|FUND|LIB|DATA|APP)%%/.test(html));
  assert.match(html, /LightweightCharts/);
  assert.equal(DATA.lockFine, true); assert.equal(DATA.lockSec, true); assert.equal(DATA.edge, false); assert.equal(DATA.LUCK, null);
  assert.deepEqual(found(html, REQ), []);
  assert.ok(!/她：/.test(html), 'page does not leak internal notes');
  const open = packKline(J(), {}).DATA; assert.equal(open.lockFine, false);
});

test('Money Luck: shipped pages carry it, every state and interval has English lines', async () => {
  const L = assets().luck, all = JSON.stringify(Object.values(L));
  for (const s of ['在线', '来去', '漏', '平']) for (const c of ['年', '月', '日', '时辰', '刻']) assert.ok((L[s]?.[c] || []).length >= 1, `${s}/${c} has no line`);
  assert.ok(!/[\u3400-\u9fff]/.test(all.replace(/"(年|月|日|时辰|刻|在线|来去|漏|平|提醒|免责)":/g, '')), 'a line is still in Chinese');
  const dir = mkdtempSync(join(tmpdir(), 'kl-luck-')), f = join(dir, 'k.json'), out = join(dir, 'o.html');
  try {
    priv(f, JSON.stringify(J()));
    await build(['--kline', f, '--out', out], { now: NOW });
    const html = readFileSync(out, 'utf8'), D = JSON.parse(html.match(/"LUCK":(\{.*?\}),"KP"/s)[1]);
    assert.ok(D.在线 && D.提醒 && D.免责, 'the page has no Money Luck lines');
    for (const w of ['Hot Streak', 'Fundamentals', 'My Cards', 'Chat Totem']) assert.ok(html.includes(w), `${w} is missing from the page`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('term cards: every bubble printed on the English chart opens a card with three English lines', () => {
  const me = readFileSync(join(HERE, '../template/kline/me.js'), 'utf8'), pg = readFileSync(join(HERE, '../template/kline/page.js'), 'utf8');
  const T = new Function(`return ${me.match(/const T ?= ?(\{[\s\S]*?\});/)[1]}`)(), key = new Function(`return ${me.match(/const key ?= ?\(?((?:\(?t\)?) ?=> ?\{[\s\S]*?\});\s*const (?:sh|tx)\b/)[1]}`)();
  for (const [k, v] of Object.entries(T)) { assert.equal(v.length, 3, k); assert.ok(v.every((x) => x.length >= 20 && !/[\u3400-\u9fff]/.test(x)), `${k}: a line is short or still in Chinese`); }
  for (const t of ['Four-system resonance', 'Long wicks', 'Pin bar · Aug', "We're so back", '3 systems change cycles', '4 systems change cycles', 'ATH', 'Double top', 'Double bottom', 'Three white soldiers', 'Three black crows', 'Vedic period change', 'Vedic sub-period change']) {
    assert.ok(T[key(t)], `${t} opens no card`);
    assert.ok(pg.includes(t.replace(/^[34](?= )/, '').replace(/ · Aug$/, '').replace(/^Four-system /, '')) , `${t} is not what the chart prints`);
  }
});

test('Research: nine cards in English for every chart, evidence in parentheses, nothing left blank', () => {
  const src = readFileSync(join(HERE, '../template/kline/report.js'), 'utf8'), cards = new Function(`${src};return RP_SPELL`)();
  assert.deepEqual(Object.keys(cards), ['zp', 'jy', 'xg', 'sy', 'fs', 'cf', 'gq', 'jk', 'lq']);
  const { DATA } = packKline(J(), {}), by = DATA.Y[0].y;
  assert.ok(DATA.ST && DATA.FAV.length, 'the page needs chart strength and favorable elements, or the tab never shows');
  const ny = 2026, segs = [{ t: '震荡', a: by, b: 2023 }, { t: '熊', a: 2024, b: 2028 }, { t: '牛', a: 2029, b: 2033 }, { t: '熊', a: 2034, b: 2036 }, { t: '牛', a: 2037, b: 2042 }, { t: '震荡', a: 2043, b: by + 89 }];
  const WX = ['木', '火', '土', '金', '水'], G = '甲乙丙丁戊己庚辛壬癸', Z = '子丑寅卯辰巳午未申酉戌亥', seen = new Set();
  for (let i = 0; i < 60; i++) {
    const L = structuredClone({ basics: { 八字: { pillars: [0, 1, 2, 3].map((k) => { const n = (i * 7 + k * 13) % 60; return G[n % 10] + Z[n % 12]; }), strength: ['身强', '身弱', '中和'][i % 3], favorable: [WX[i % 5], WX[(i + 1) % 5]], unfavorable: [WX[(i + 2) % 5], WX[(i + 3) % 5]] } },
      cycles: DATA.cycles, natal: DATA.natal, niu: { segs, now: segs[1] }, dy: DATA.cycles.map((c, j) => ({ y: c.start_year, avg: 40 + (j * 7) % 25 })), by, ny, mo: 12 });
    for (const [k, make] of Object.entries(cards)) {
      const r = make(L), all = [r.字, ...(r.签 || [])].join(' ');
      assert.ok(!/[\u3400-\u9fff]|undefined|NaN|\bnull\b/.test(all), `${k}: ${all.slice(0, 120)}`);
      assert.ok(r.字.length > 250 && r.字.length < 700, `${k} runs ${r.字.length} characters`);
      assert.ok(/\([^)]+\)/.test(r.字), `${k} shows no chart evidence`);
      assert.ok(!/\.\.|\s{2,}|\s[.,;:]/.test(r.字.replace(/\n/g, ' ')), `${k} has broken punctuation: ${r.字}`);
      assert.ok(!/\b(guaranteed?|accurate|destin(?:y|ed)|get rich)\b/i.test(all), `${k} over-promises`);
      seen.add(all);
    }
  }
  assert.ok(seen.size > 400, 'different charts must not read the same');
});

test('Compare: Bitcoin by calendar year, public figures by age; every line in English, no birth data, no promises', () => {
  const src = readFileSync(join(HERE, '../template/kline/compare.js'), 'utf8'), w = {}, [TXT, LIKE] = new Function('window', `${src};return [CMP_TXT,CMP_LIKE]`)(w), raw = w.CMP_RAW;
  assert.equal(raw[0].name, 'Bitcoin'); assert.equal(raw[0].al, 'year'); assert.ok(raw.length > 160);
  assert.equal(new Set(raw.map((r) => r.name)).size, raw.length, 'two people share a name');
  for (const r of raw) assert.ok(!/\d{4}-\d\d-\d\d|pillars|born"/.test(JSON.stringify(r)), `${r.name} carries birth data`);
  for (const r of raw.slice(1)) {
    assert.ok(r.al === 'age' && r.ev.length >= 7, r.name);
    for (const [y, age, line] of r.ev) {
      assert.ok(Math.abs(y - r.by - age) <= 1, `${r.name} ${y}: age does not match`);
      assert.ok(/^["'$\dA-Z]/.test(line) && /[.!?]["')]?$/.test(line) && line.length <= 200, `${r.name} ${y}: ${line}`);
      assert.ok(!/[\u3400-\u9fff\u2014]|undefined|\s{2,}|\b(destined|guaranteed?|suicide)\b/i.test(line), `${r.name} ${y}: ${line}`);
    }
  }
  const words = JSON.stringify([Object.values(TXT), Object.values(LIKE)]).replaceAll('【名】', 'N');
  assert.ok(!/[\u3400-\u9fff\u2014]|\b(buy|sell|guaranteed?|accurate|destined|profit)\b/i.test(words), words.match(/.{20}\b(buy|sell|guaranteed?|accurate|destined|profit)\b/i)?.[0]);
  assert.ok(/not its price/.test(JSON.stringify(TXT)), 'say that the Bitcoin line is not a price');
  // any reader against any figure fills two or three boxes and one line
  const ctx = pageContext(packKline(J(), {}).DATA, { now: NOW }), like = ctx.run('(...a)=>JSON.parse(JSON.stringify(meLike(...a)))'), T = JSON.parse(ctx.run('JSON.stringify(CMP_LIKE)')), O = (k) => ({ d: k[0], q: k[1], h: k[2], w: k[3], a: k[4], s: k[5] });
  const people = raw.filter((r) => r.k); let n = 0;
  for (const [i, u] of people.entries()) for (const c of people) { if (u === c) continue; n++;
    const r = like({ ...O(u.k), y: u.k[4] ? 2030 : 0, near: true }, O(c.k), -1, people.length, T, i);
    assert.ok(r.C.length >= 2 && r.C.length <= 3 && r.line && !/undefined|NaN|null|[\u3400-\u9fff]/.test(JSON.stringify(r).replaceAll('【名】', 'N')), `${u.name} and ${c.name}: ${JSON.stringify(r)}`); }
  assert.ok(n > 25000);
});

test('pickBars: selects decades, 3 past to 7 future years, 6 months, and 7 days using today as anchor', () => {
  const { DATA } = packKline(J(), {});
  const { today, out } = pickBars(DATA, { now: NOW });
  assert.equal(today, '2026-12-03');
  assert.ok(out.DY.length >= 5);
  assert.deepEqual(out.Y.map((x) => x.key), Array.from({ length: 11 }, (_, i) => 'Y' + (2023 + i)));
  assert.deepEqual(out.Y.map((x) => x.status).slice(0, 5), ['Past', 'Past', 'Past', 'Current', 'Ahead']);
  assert.equal(out.M.length, 6); assert.equal(out.M[0].status, 'Current');
  assert.equal(out.D.length, 7); assert.equal(out.D[0].key, 'D2026-12-03');
  for (const lv of ['DY', 'Y', 'M', 'D']) {
    for (const it of out[lv]) {
      assert.ok(it.key && it.label && it.status);
      assert.ok(lv === 'DY' ? it.decade_factors : it.factors);
    }
  }
  const txt = JSON.stringify(out);
  assert.ok(!txt.includes('1996-05-20') && !txt.includes('10:55') && !txt.includes('西湖'), 'must not include birth details');
  assert.ok(!/ · (?:age \d+|\d+ (?:years old|yrs?|yo|岁))/i.test(txt), 'must not include exact age');
});

// Build a valid English reading for any bar based on its factors (test helper)
function good(lv, it) {
  const past = it.status === 'Past';
  const vedicRaw = (it.factors && (it.factors.Vedic || it.factors.印占)) || (it.因素 && it.因素.印占) || [];
  const f = Array.isArray(vedicRaw) ? vedicRaw.join('; ') : String(vedicRaw || '');
  const hard = lv === 'D' && /\bnaidhana\b/i.test(f);
  const tired = lv === 'D' && /moon is in house 8 from the natal moon/i.test(f);

  const shiftNotes = [];
  if (lv === 'Y') {
    const y = String(it.key || '').slice(1);
    for (const m of f.matchAll(/（(\d{4})-(\d{2})-(\d{2}) 起）|\((?:from|starting|begins?)\s+(\d{4})-(\d{2})-(\d{2})\)/gi)) {
      const yy = m[1] || m[4], mm = m[2] || m[5], dd = m[3] || m[6];
      if (yy === y) shiftNotes.push(`${mm}-${dd}`);
    }
  } else {
    for (const m of f.matchAll(/(?:(\d{4})-(\d{2})-(\d{2}) ?)?(\d{2}:\d{2})? 起换成这个|(?:switches?|changes?|shifts?)\s+(?:to\s+this\s+)?(?:from|at|on)\s+(?:(\d{4})-(\d{2})-(\d{2})\s*)?(\d{2}:\d{2})?/gi)) {
      const mo = m[2] || m[5], dd = m[3] || m[6], hm = m[4] || m[7];
      const part = [mo && dd ? `${mo}-${dd}` : '', hm || ''].filter(Boolean).join(' ');
      if (part) shiftNotes.push(part);
    }
  }
  const shiftSuffix = shiftNotes.length ? `; shift around ${shiftNotes.slice(0, 2).join(' and ')}` : '';
  const baseMain = hard && tired
    ? 'Tasks meet 【extra resistance】 and you may feel tired by evening'
    : hard
    ? 'More friction today; tasks take extra effort'
    : tired
      ? 'Lower energy today; take it easy and rest early'
      : 'Busy stretch with tasks lining up one after another';

  const n = { DY: 3, Y: 3, M: 2, D: 2 }[lv];
  const tags = ['Work', 'Income', 'Friends'];
  const takeaways = [
    'Opportunities pick up at work and schedules stay full',
    'Cash flows both in and out as expenses rise too',
    'More time spent talking and catching up with friends',
  ];
  const e = {
    mainLine: baseMain + shiftSuffix,
    events: Array.from({ length: n }, (_, i) => ({
      tag: tags[i],
      takeaway: takeaways[i],
      goodFor: past ? '' : 'Handling top priorities before adding more',
      watchFor: past ? '' : 'Overcommitting across too many threads at once',
      checkAgainst: past ? 'Adjusted daily schedule and took on new responsibilities' : '',
      evidence: {
        BaZi: 'Annual stem shows wealth star',
        ZiWei: '',
        Western: '',
        Vedic: hard && i === 0 ? 'Nakshatra nine-part rhythm: Naidhana' : '',
      },
    })),
    systems: {
      BaZi: { plain: 'More openings show up in day-to-day work', terms: 'Annual wealth star visible in stems' },
      ZiWei: { plain: 'More back-and-forth with peers and contacts', terms: 'Annual Life Palace lands in Friends Palace' },
      Western: { plain: 'Focus leans toward long-term career direction', terms: 'Transit Jupiter trine natal Sun' },
      Vedic: { plain: 'Extra spending areas require closer tracking', terms: 'Sub-period lord sits in 12th house' },
    },
  };

  const pick = (who, src, takeaway, evidence) => [{ [who]: src, takeaway, evidence }];
  if (lv === 'DY') {
    const ys = it.years || it.各年;
    e.bestYears = pick('year', ys[0].year, 'Work moves forward with fewer obstacles', 'BaZi annual stem shows wealth star');
    e.hardYears = pick('year', ys[1].year, 'Extra pressure around shared obligations', 'BaZi annual branch creates tension');
  }
  if (lv === 'Y') {
    const c = it.months_in_year || it.monthsInYear || it.months || it.这一年里的月份;
    if (c) {
      const best = (c.stronger_candidates || c.好的候选)[0].label;
      const hardM = (c.challenging_candidates || c.费劲的候选)[0].label;
      e.bestMonths = pick('month', best, 'Work moves forward with fewer obstacles', 'BaZi monthly stem supports output');
      e.hardMonths = pick('month', hardM, 'Schedules feel tighter with extra errands', 'Monthly branch brings added friction');
    }
  }
  if (lv === 'M') {
    const c = it.days_in_month || it.daysInMonth || it.days || it.这个月里的日子;
    if (c) {
      const best = (c.stronger_candidates || c.好的候选)[0].label;
      const hardD = (c.challenging_candidates || c.费劲的候选)[0].label;
      e.bestDays = pick('day', best, 'Work moves forward with fewer obstacles', 'Daily stems align with steady pace');
      e.hardDays = pick('day', hardD, 'Schedules feel tighter with extra errands', 'Daily branch adds extra friction');
    }
  }
  return e;
}

test('checkEntry: accepts valid entries and rejects CJK, luck, certainty, jargon, word limits, past advice, trading, assumptions, and missing clock times', () => {
  const { out } = briefOf(J(), { now: NOW });
  const y = out.Y.find((x) => x.status === 'Ahead'), past = out.Y.find((x) => x.status === 'Past');
  assert.deepEqual(checkEntry('Y', good('Y', y), y), []);
  assert.deepEqual(checkEntry('Y', good('Y', past), past), []);
  const bad = (patch, it = y) => { const e = good('Y', it); patch(e); return checkEntry('Y', e, it).join('\n'); };

  assert.match(bad((e) => { e.mainLine = 'This year brings the the same pace'; }), /the the/);
  assert.match(bad((e) => { e.events[0].takeaway = 'Work feels more 稳 this year'; }), /untranslated CJK text/);
  assert.match(bad((e) => { e.mainLine = 'This is a lucky year ahead'; }), /luck\/fortune language/);
  assert.match(bad((e) => { e.mainLine = 'Promotion will happen this autumn'; }), /certainty\/prediction language/);
  assert.match(bad((e) => { e.events[0].takeaway = 'Jupiter shines on your Career Palace'; }), /astrology jargon/);
  assert.match(bad((e) => { e.events[0].takeaway = Array.from({ length: 22 }, (_, i) => 'word' + i).join(' '); }), /18 words or fewer/);
  assert.match(bad((e) => { e.events[0].goodFor = 'Go out more'; }, past), /Past.*goodFor.*watchFor/);
  assert.match(bad((e) => { e.events[0].checkAgainst = ''; }, past), /checkAgainst.*required/);
  assert.match(bad((e) => { e.events[1].takeaway = 'Good time to buy the dip and go long'; }), /trading\/investing language/);
  assert.match(bad((e) => { e.events[2].takeaway = 'Plan household finances with your husband'; }), /assumes a specific relationship/);
  assert.match(bad((e) => { e.events[2].takeaway = 'Spend more time with your kids'; }), /mentions children directly/);
  assert.equal(bad((e) => { e.events[2].takeaway = 'If you have children, schedule steady time together'; }), '');
  assert.match(bad((e) => { e.mainLine = 'Pace shifts during the Hai double-hour'; }), /clock times/);
  assert.equal(bad((e) => { e.mainLine = 'Pace shifts during the Hai double-hour (20:40–22:40)'; }), '');
  assert.match(bad((e) => { delete e.systems.ZiWei; }), /"systems" must include/);
  assert.match(bad((e) => { e.events = e.events.slice(0, 1); }), /"events" must have 3–4 items/);
});

test('cleanup helpers: singles flags leftovers and mend normalizes quotes, spaces, empty markers, and past advice', () => {
  assert.deepEqual(singles('A steady week with fewer surprises'), []);
  assert.deepEqual(singles('Finish TODO before shipping'), ['TODO']);
  assert.deepEqual(singles('Work in the the morning'), ['the the']);
  assert.deepEqual(singles('Has 中文 inside'), ['untranslated CJK text']);

  const e = {
    mainLine: '  “Busy”  stretch\u00A0ahead  ',
    events: [{ tag: 'Work', takeaway: 'Steady pace', goodFor: 'Plan ahead', watchFor: 'N/A', checkAgainst: 'Changed jobs', evidence: { BaZi: 'none', Vedic: 'Sub-period lord in 12th' } }],
    systems: { Vedic: { plain: '  Quiet   week ', terms: '  12th   house ' } },
  };
  mend(e, { state: 'Past' });
  assert.equal(e.mainLine, '"Busy" stretch ahead');
  assert.equal(e.events[0].goodFor, '');
  assert.equal(e.events[0].watchFor, '');
  assert.equal(e.events[0].evidence.BaZi, '');
  assert.equal(e.systems.Vedic.plain, 'Quiet week');
  assert.equal(e.systems.Vedic.terms, '12th house');
});

test('API client: birth info + current place without year; expects xuanji.kline/0.2 up to 32 MB', async () => {
  assert.doesNotThrow(() => validate('kline', REQ));
  assert.throws(() => validate('kline', { ...REQ, year: 2026 }), /INPUT_INVALID/);
  assert.doesNotThrow(() => validate('kline', { ...REQ, time: '10:55:07', time_precision: 'second' }));
  assert.throws(() => validate('kline', { ...REQ, time: '10:55', time_precision: 'second' }), /INPUT_INVALID/);
  assert.throws(() => validate('profile', { ...REQ, time: '10:55:07' }), /INPUT_INVALID/);
  assert.throws(() => validate('kline', { ...REQ, now_city: 'Hangzhou', now_place: { lat: 30, lon: 120 } }), /INPUT_INVALID/);
  const ok = await callAPI('kline', REQ, { fetchImpl: async () => new Response(JSON.stringify({ schema: 'xuanji.kline/0.2', status: 'ok', kline: {}, fine: {}, pad: 'x'.repeat(3 * 1024 * 1024) })) });
  assert.equal(ok.schema, 'xuanji.kline/0.2');
  await assert.rejects(callAPI('kline', REQ, { fetchImpl: async () => new Response(JSON.stringify({ schema: 'xuanji.kline/0.1', status: 'ok', kline: {}, fine: {} })) }), /RESPONSE_INVALID/);
});

test('CLI build: create-only 0600 file; PART_INVALID aborts without writing; null bar falls back to built-in summary', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kline-'));
  try {
    const kf = join(dir, 'kline.json'), pd = join(dir, 'kline-parts'), out = join(dir, 'life-kline.html');
    priv(kf, JSON.stringify(J())); mkdirSync(pd);
    const { out: items } = briefOf(J(), { now: NOW });
    const write = (patch) => {
      for (const p of PARTS) {
        const o = {};
        for (const it of items[p.lv]) o[it.key] = good(p.lv, it);
        if (patch) patch(p, o);
        const f = join(pd, p.file);
        if (existsSync(f)) rmSync(f);
        priv(f, JSON.stringify(o));
      }
    };

    // One invalid reading: outputs nothing
    write((p, o) => { if (p.lv === 'Y') o[items.Y[5].key].mainLine = 'This is a lucky year'; });
    const err = []; const orig = console.error; console.error = (s) => err.push(String(s));
    try { await assert.rejects(build(['--kline', kf, '--parts', pd, '--out', out], { now: NOW }), /REPORT_RULES_FAILED/); } finally { console.error = orig; }
    assert.ok(err.some((l) => l.startsWith('PART_INVALID 02-years.json ' + items.Y[5].key)));
    assert.ok(!existsSync(out));

    // Set the failing bar to null: succeeds and merges all remaining bars
    write((p, o) => { if (p.lv === 'Y') o[items.Y[5].key] = null; });
    const logs = []; const ol = console.log; console.log = (s) => logs.push(String(s));
    try { await build(['--kline', kf, '--parts', pd, '--out', out], { now: NOW }); } finally { console.log = ol; }
    assert.deepEqual(logs[0], 'REPORT_SAVED');
    const total = PARTS.reduce((a, p) => a + items[p.lv].length, 0);
    assert.equal(logs[1], 'READINGS ' + (total - 1));
    for (const name of ['AGENTS.md', 'CLAUDE.md']) assert.match(readFileSync(join(dirname(kf), name), 'utf8'), /^# This folder is your Xuanji chart folder/, name);
    assert.match(logs[2] || '', /^FOLDER_NOTE /);
    const note = readFileSync(join(dirname(kf), 'AGENTS.md'), 'utf8');
    assert.match(note, /`diary\/`/); assert.doesNotMatch(note, /\.\.\//);
    assert.equal(statSync(out).mode & 0o777, 0o600);
    const html = readFileSync(out, 'utf8');
    assert.deepEqual(found(html, REQ), []);
    assert.match(html, /Generated by AI/);
    await assert.rejects(build(['--kline', kf, '--out', out], { now: NOW }), /OUTPUT_EXISTS/);

    // Without --parts: builds with built-in summaries only
    const out2 = join(dir, 'life-kline-2.html');
    const l2 = []; console.log = (s) => l2.push(String(s));
    try { await build(['--kline', kf, '--out', out2], { now: NOW }); } finally { console.log = ol; }
    assert.deepEqual(l2.slice(0, 2), ['REPORT_SAVED', 'READINGS 0']);
    assert.match(l2[2] || '', /already exists; unchanged/);
    await assert.rejects(build(['--kline', kf, '--out', join(dir, 'x.txt')]), /REPORT_CONFIG_INVALID/);

    // Rectified to minute: unlocks 15m/5m/1m while keeping seconds locked
    const out3 = join(dir, 'life-kline-3.html');
    console.log = () => {};
    try { await build(['--kline', kf, '--out', out3, '--calibrated', 'minute'], { now: NOW }); } finally { console.log = ol; }
    const d3 = readFileSync(out3, 'utf8');
    assert.match(d3, /"lockSec":true/); assert.match(d3, /"lockFine":false/);
    assert.match(readFileSync(out2, 'utf8'), /"lockFine":true/);

    // Rectified to second: unlocks seconds too
    const out4 = join(dir, 'life-kline-4.html');
    console.log = () => {};
    try { await build(['--kline', kf, '--out', out4, '--calibrated', 'second'], { now: NOW }); } finally { console.log = ol; }
    const d4 = readFileSync(out4, 'utf8'); assert.match(d4, /"lockSec":false/); assert.match(d4, /"lockFine":false/);
    await assert.rejects(build(['--kline', kf, '--out', join(dir, 'y.html'), '--calibrated', 'hour']), /REPORT_CONFIG_INVALID/);

    // K-Line Diary: --log embeds local diary days; omitting it leaves LOG null.
    const { addEntry, addCheck } = await import('../scripts/life_log.mjs');
    const ld = join(dir, 'diary'), dn = Date.parse('2026-11-20T00:00:00Z') / 864e5;
    await addEntry(ld, { date: '2026-11-20', what: 'Discussed the next fictional order.', decision: 'Started with a smaller order.', area: 'career', source: 'user said' });
    await addCheck(ld, { date: '2026-11-20', line: 'Communication may flow more easily.', system: 'BaZi', area: 'career', verdict: 'yes', note: 'The fictional client replied quickly.' });
    const out5 = join(dir, 'life-kline-5.html');
    console.log = () => {};
    try { await build(['--kline', kf, '--out', out5, '--log', ld], { now: NOW }); } finally { console.log = ol; }
    const d5 = readFileSync(out5, 'utf8');
    assert.match(d5, new RegExp(`"LOG":\\{"${dn}":\\{"事":\\[\\{"w":"Discussed the next fictional order\\.","d":"Started with a smaller order\\."\\}\\],"对":\\[\\{"s":"Communication may flow more easily\\.","sys":"BaZi","v":"yes","n":"The fictional client replied quickly\\."\\}\\]\\}\\}`));
    assert.match(readFileSync(out2, 'utf8'), /"LOG":null/);
    await assert.rejects(build(['--kline', kf, '--out', join(dir, 'z.html'), '--log', join(dir, 'missing-diary')]), /LOG_DIR_INVALID/);

    // Missing part file
    rmSync(join(pd, '04-days.json'));
    const r = await readParts(pd, J(), { now: NOW });
    assert.ok(r.problems.includes('PART_MISSING_OR_PRIVATE 04-days.json'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('check_report handles multi-MB K-line HTML files without hitting the 2 MB cap', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kline-chk-'));
  try {
    const rq = join(dir, 'kline_request.json'), big = join(dir, 'life-kline.html');
    priv(rq, JSON.stringify(REQ)); priv(big, '<html>' + 'x'.repeat(5 * 1024 * 1024) + '</html>');
    const err = []; const orig = console.error; console.error = (s) => err.push(String(s));
    try { await checkReport(['--request', rq, '--report', big]); } finally { console.error = orig; }
    assert.deepEqual(err, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// Lifetime slice fixture: 260 days of second-level data plus precomputed engine bars for H/Q/F/N
const L0 = JSON.parse(readFileSync(join(HERE, 'fixtures/kline_life_slice.json'), 'utf8'));
const LNOW = L0.fine.today * 86400 + 4 * 3600;   // noon (Asia/Shanghai) on fixture's today

test('lifetime slice: base64-encodes second-level data and decodes in page to 2 decimal places', () => {
  const { DATA } = packKline(JSON.parse(JSON.stringify(L0)), {});
  assert.equal(DATA.SEC.enc, 1); assert.equal(typeof DATA.SEC.sh.印占, 'string');
  const c = pageContext(DATA, { now: LNOW });
  const raw = L0.fine.sec;
  const got = JSON.parse(c.run('JSON.stringify({sh:Array.from(SECD.sh.印占.slice(0,600)),gast:Array.from(SECD.gast.slice(0,5)),moon:Array.from(SECD.moon.slice(0,6)),life:SECLIFE})'));
  assert.equal(got.life, true);
  raw.sh.印占.slice(0, 600).forEach((v, i) => {
    if (v == null) assert.ok(got.sh[i] === null);
    else assert.ok(Math.abs(got.sh[i] - v) < 1e-5, `sh[${i}] ${got.sh[i]} vs ${v}`);
  });
  raw.gast.slice(0, 5).forEach((v, i) => assert.equal(got.gast[i], v));
  raw.moon.slice(0, 6).forEach((v, i) => assert.ok(Math.abs(got.moon[i] - v) < 1e-4));
});

test('lifetime slice: live-computed 2h, 15m, 5m, and 1m bars match engine output bar-for-bar', () => {
  const { DATA } = packKline(JSON.parse(JSON.stringify(L0)), {});
  const c = pageContext(DATA, { now: LNOW });
  const SYS = ['八字', '西洋', '印占', '紫微'];
  for (const iv of ['N', 'F', 'Q', 'H']) {
    const eng = L0.fine.bars[iv].slice(1, -1);
    const ta = c.run(`secL(${eng[0].t})`), tb = c.run(`secL(${eng[eng.length - 1].t})`) + 3 * 3600;
    const gen = new Map(JSON.parse(c.run(`JSON.stringify(fineBars('${iv}',${ta},${tb}))`)).map((b) => [b.t, b]));
    let n = 0;
    for (const e of eng) {
      const g = gen.get(c.run(`secL(${e.t})`)); assert.ok(g, `${iv} ${new Date(e.t).toISOString()} was not live-computed`); n++;
      assert.deepEqual([g.o, g.h, g.l, g.c], [e.o, e.h, e.l, e.c], `${iv} ${new Date(e.t).toISOString()} OHLC`);
      for (const k of SYS) assert.equal(g.s[k] ?? null, e.s[k] ?? null, `${iv} ${k}`);
      assert.equal(g.v, e.v, `${iv} activity`);
      for (const k of iv === 'H' ? ['z', 'ph', 'lg', 'vl', 'mx', 'ha'] : ['k', 'ph', 'lg', 'nv', 'as', 'sl', 'ss', 'ha']) {
        assert.deepEqual(g.info[k], e.info[k], `${iv} info.${k}`);
      }
    }
    assert.ok(n >= 50, `${iv} only checked ${n} bars`);
  }
});

test('lifetime slice: switching to another day uses live slice; clicking Today restores current slice and header shows viewed date', () => {
  const { DATA } = packKline(JSON.parse(JSON.stringify(L0)), {});
  const c = pageContext(DATA, { now: LNOW });
  const far = LNOW + 90 * 86400;
  const r = JSON.parse(c.run(`(()=>{setIv('N',${far}-3600,${far}+3600);const a=[B.N===B0.N,B.N.length,B.N[0].t<=${far}&&${far}<=B.N[B.N.length-1].t];header();const hdr=document.getElementById('px').innerHTML;setIv('N');return JSON.stringify([...a,hdr,B.N[0].t<=NOW&&NOW<=B.N[B.N.length-1].t])})()`));
  assert.equal(r[0], false); assert.ok(r[1] > 2000); assert.equal(r[2], true);
  assert.match(r[3], /\d{4}-\d{2}-\d{2}/);
  assert.ok(!/[\u4e00-\u9fff]/.test(r[3]), 'header date indicator should be in English');
  assert.equal(r[4], true);
});

test('locked intervals only point to the website; the page never waits, fetches, or sends anything', () => {
  const { html, DATA } = packKline(JSON.parse(JSON.stringify(L0)), { lockFine: true });
  assert.match(html, /dangan\.html\?cal=kline/); assert.match(html, /复制给你的 AI” \(Copy for your AI\)/); assert.match(html, /QRC/);
  assert.ok(!/Send it back|xjpair|\/v1\/kline/.test(html), 'the website has no send-back button');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(html.replace(/[\s\S]*?<script>const DATA=/, '')), 'the finished page works offline and sends nothing');
  assert.ok(!('PAIR_API' in DATA) && !('CAL' in DATA));
});

test('yearly candles follow the same rule as the other intervals: wicks reach the best and hardest month of the year', () => {
  const { DATA } = packKline(J(), {}), c = pageContext(DATA, { now: NOW }), r = JSON.parse(c.run('JSON.stringify({Y:B.Y.map(b=>[b.y,b.o,b.h,b.l,b.c]),M:B.M.map(b=>[b.t,b.c]),name:B.Y.filter(b=>b.bm).map(b=>monOf(b.bm))})'));
  const G = new Map(); for (const [t, v] of r.M) { const y = new Date(t * 1000).getUTCFullYear(); G.set(y, [...(G.get(y) || []), v]); }
  for (const [y, o, h, l, cl] of r.Y) { const m = G.get(y) || []; assert.equal(h, Math.max(o, cl, ...m), `${y} high`); assert.equal(l, Math.min(o, cl, ...m), `${y} low`); }
  assert.ok(r.name.length && r.name.every((n) => /^[A-Z][a-z]{2}$/.test(n)), 'month names are English');
});

test('current year and month list what is already past; advice pointing back at it is returned; life-is-ending wording is returned', async () => {
  const { goneDate, checkEntry } = await import('../scripts/kline_rules.mjs');
  const { out } = briefOf(J(), { now: NOW });
  const y = out.Y.find((x) => x.status === 'Current'), m = out.M[0];
  assert.ok(Array.isArray(y.months_already_past)); assert.ok(Array.isArray(m.days_already_past)); assert.equal(out.Y.at(-1).months_already_past, undefined);
  if (y.months_in_year) for (const c of [...y.months_in_year.stronger_candidates, ...y.months_in_year.challenging_candidates]) assert.ok(['Past', 'Current', 'Ahead'].includes(c.status));
  const Y = { months_already_past: [2, 3, 5, 8, 9, 10, 11] }, M = { days_already_past: ['12/7', '12/9', '12/10'] }, D = { past_years_in_decade: [2025] };
  assert.equal(goneDate('Y', 'Avoid clashing with your boss in Aug and Dec', Y), 'Aug'); assert.equal(goneDate('Y', 'Clear the books in December', Y), null); assert.equal(goneDate('Y', 'May bring visitors', Y), null); assert.equal(goneDate('Y', 'Hold off until May', Y), 'May');
  assert.equal(goneDate('M', 'Stay quiet around Dec 9 and 10', M), 'Dec 9'); assert.equal(goneDate('M', 'Rest on Dec 30', M), null); assert.equal(goneDate('DY', 'Do not push through 2025', D), '2025'); assert.equal(goneDate('DY', 'Read the 2031 lease closely', D), null);
  const set = Object.fromEntries(['BaZi', 'ZiWei', 'Western', 'Vedic'].map((k) => [k, { plain: '', terms: '' }]));
  const e = (takeaway) => ({ mainLine: 'A quiet day', events: [{ tag: 'Home', takeaway, evidence: { BaZi: 'Daily pillar' } }, { tag: 'Work', takeaway: 'Small tasks come one at a time', evidence: { BaZi: 'Daily pillar' } }], systems: set });
  assert.ok(checkEntry('D', e('Put your affairs in order'), { status: 'Ahead' }).some((h) => h.includes('life is ending')));
  // the checker reads the same field names the brief writes (life_stage, months_in_year, travel_signals)
  const yr = out.Y.find((x) => x.status === 'Past' && x.months_in_year);
  if (yr) { const ev = (o) => ({ tag: 'Work', takeaway: 'Steady work', goodFor: '', watchFor: '', checkAgainst: 'A project wrapped up', evidence: { BaZi: 'Annual pillar' }, ...o });
    const Yr = { mainLine: 'A steady year', events: [ev(), ev(), ev({ checkAgainst: 'Applying for jobs after school' })], systems: set };
    assert.ok(checkEntry('Y', Yr, yr).some((h) => h.includes('bestMonths')));
    Object.assign(Yr, Object.fromEntries(['bestMonths', 'hardMonths'].map((k) => [k, [{ month: 'x', takeaway: 'Fine', evidence: 'Monthly pillar' }]])));
    assert.ok(checkEntry('Y', Yr, { ...yr, life_stage: 'Prime adulthood' }).some((h) => h.includes('life stage'))); }
});

test('kline: the computer time zone and the request disagree, or tz is missing: stop and ask before sending anything', async () => {
  const { tzToAsk } = await import('../scripts/client.mjs');
  const at = new Date('2026-12-26T00:00:00Z');
  assert.match(tzToAsk('Asia/Shanghai', 'America/Los_Angeles', at), /--tz-asked yes/);
  assert.match(tzToAsk(undefined, 'Asia/Shanghai', at), /--tz-asked yes/);
  assert.equal(tzToAsk('Asia/Shanghai', 'Asia/Shanghai', at), null);
  assert.equal(tzToAsk('Asia/Shanghai', 'Asia/Singapore', at), null);   // same clock
  assert.equal(tzToAsk('Asia/Shanghai', 'UTC', at), null);              // cloud machine
});

test('kline_brief --out saves a long part to an owner-only file and never overwrites', { skip: process.platform === 'win32' }, async () => {
  const fs = await import('node:fs/promises'), os = await import('node:os'), path = await import('node:path');
  const { writePrivateText } = await import('../scripts/private_files.mjs');
  const { main } = await import('../scripts/kline_brief.mjs');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'xj-brief-')), k = path.join(dir, 'kline.json'), o = path.join(dir, 'brief-02.json');
  await writePrivateText(k, JSON.stringify(J()));
  await main([k, '--part', '02-years.json', '--out', o]);
  assert.equal((await fs.stat(o)).mode & 0o777, 0o600);
  const p = JSON.parse(await fs.readFile(o, 'utf8')); assert.equal(p.file, '02-years.json'); assert.ok(p.items.length > 5);
  await assert.rejects(main([k, '--part', '02-years.json', '--out', o]));
});

test('daily bars: Naidhana days and Moon-in-House-8 days must be named, using the wording the brief really prints', () => {
  let hard = 0, tired = 0;
  for (let d = 0; d < 40; d++) {
    const it = briefOf(J(), { now: NOW + d * 86400 }).out.D[0];
    const f = JSON.stringify(it.factors.Vedic || it.factors.印占);
    const isHard = /Naidhana/.test(f), isTired = /House 8 from the natal Moon/.test(f);
    if (!isHard && !isTired) continue;
    const ok = checkEntry('D', good('D', it), it).join('\n');
    assert.ok(!/Naidhana|natal Moon/.test(ok), it.key + ' a reading that names it must pass: ' + ok);
    const bare = good('D', it);
    bare.mainLine = 'A calm ordinary day at the desk';
    for (const x of bare.events) { x.takeaway = 'Messages get answered by noon'; x.goodFor = ''; x.watchFor = ''; x.evidence.Vedic = ''; }
    for (const x of Object.values(bare.systems)) { x.plain = 'Small tasks fill the day'; x.terms = 'term'; }
    const hits = checkEntry('D', bare, it).join('\n');
    if (isHard) { hard++; assert.match(hits, /Naidhana/, it.key + ' must be sent back'); }
    if (isTired) { tired++; assert.match(hits, /House 8 from the natal Moon/, it.key + ' must be sent back'); }
  }
  assert.ok(hard > 0 && tired > 0, 'the made-up chart must contain both kinds of day');
});

test('factors and travel signals read as English: no "House 2 House", "House 4, 11 House", or glued words', () => {
  let houses = 0;
  for (let d = 0; d < 6; d++) {
    const t = JSON.stringify(briefOf(J(), { now: NOW + d * 86400 }).out);
    houses += (t.match(/rules Houses? \d/g) || []).length;
    assert.deepEqual(t.match(/\d+ House\b[^"]{0,20}|Vedicperiod|period lord[A-Z]/g) || [], []);
  }
  assert.ok(houses > 0, 'the made-up chart must contain house-lord lines');
});
