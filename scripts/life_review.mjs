#!/usr/bin/env node
// K-Line Diary review: compare the user's local diary with calculated Life K-Line weather.
// SPDX-License-Identifier: Apache-2.0
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { checkKline, packKline } from './kline_pack.mjs';
import { pageContext } from './kline_vm.mjs';
import { scoreDays, scoreItem } from './life_score.mjs';
import { enTerms } from './en/kline_terms.mjs';
import { readPrivateJSON, writePrivateText } from './private_files.mjs';
import { readLog, isDate } from './life_log.mjs';

export const REVIEW_SCHEMA = 'xuanji.life_review/0.1';
const IVN = { D: 'day', W: 'week', M: 'month', Y: 'year' };
const SYS = { '八字': 'BaZi', '紫微': 'Zi Wei', '西洋': 'Western', '印占': 'Vedic', BaZi: 'BaZi', ZiWei: 'Zi Wei', Western: 'Western', Vedic: 'Vedic' };
const AREA = {
  '事业': 'career', career: 'career', '工作': 'career',
  '钱': 'money', money: 'money',
  '感情': 'love', love: 'love',
  '人际': 'people', people: 'people', friends: 'people',
  '家': 'family', home: 'family', family: 'family',
  '身体': 'health', wellbeing: 'health', health: 'health',
  '心情': 'mood', Mood: 'mood', mood: 'mood',
  '学习': 'study', study: 'study',
  '出行': 'travel', Travel: 'travel', travel: 'travel',
  '表达': 'expression', Expression: 'expression', expression: 'expression',
  '其他': 'other', other: 'other',
};
const dnOf = (s) => Date.parse(s + 'T00:00:00Z') / 864e5;
const ymdOf = (dn) => new Date(dn * 864e5).toISOString().slice(0, 10);
const r1 = (v) => Math.round(v * 10) / 10;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const agreementText = (ag) => ag == null ? '' : ag >= 70 ? 'the systems broadly agree' : ag >= 40 ? 'the systems differ' : 'the systems point in different directions';

export function chartOf(J, { now, pack = {} } = {}) {
  if (checkKline(J)) throw Error('KLINE_INVALID');
  const { DATA } = packKline(J, { lockFine: true, lockSec: true, ...pack });
  const ctx = pageContext(DATA, { now });
  const raw = JSON.parse(ctx.run(`JSON.stringify((()=>{const pick=b=>({dn:b.dn==null?null:b.dn,y:b.y==null?null:b.y,o:b.o,h:b.h,l:b.l,c:b.c,ag:b.ag==null?null:b.ag,lb:label(b),st:stOf(b)});return {now:Math.floor(NOW/DAY),D:B.D.map(pick),W:B.W.map(pick),M:B.M.map(pick),Y:B.Y.map(pick)}})())`));
  const span = (iv, b, i, list) => iv === 'D' ? [b.dn, b.dn] : iv === 'W' ? [b.dn, b.dn + 6] : iv === 'M' ? [b.dn, list[i + 1] ? list[i + 1].dn - 1 : b.dn + 30] : [dnOf(`${b.y}-01-01`), dnOf(`${b.y}-12-31`)];
  for (const iv of ['D', 'W', 'M', 'Y']) raw[iv] = raw[iv].map((b, i, list) => { const [a, z] = span(iv, b, i, list); return { ...b, iv, a, z }; });
  const items = (b) => JSON.parse(ctx.run(`JSON.stringify((()=>{const b=${b.iv === 'Y' ? `B.Y.find(x=>x.y===${+b.y})` : `B.${b.iv}.find(x=>x.dn===${+b.dn})`};return b?itemsOf(b).map(x=>({system:x.sys,area:x.d,tone:x.t,text:x.txt})):[]})())`)).map((x) => ({
    system: SYS[x.system] || enTerms(x.system), area: AREA[x.area] || 'other', tone: x.tone, text: enTerms(x.text),
  }));
  return { ...raw, items };
}

const zoneOf = (b) => b.c >= 50 ? 'tailwind' : 'headwind';
function weatherOf(b, ref = null) {
  return {
    granularity: IVN[b.iv], period: enTerms(b.lb), start: ymdOf(b.a), end: ymdOf(b.z),
    open: b.o, close: b.c, high: b.h, low: b.l, weather: zoneOf(b), distance_from_normal: r1(Math.abs(b.c - 50)),
    direction: b.c >= b.o ? 'rising' : 'falling', agreement: b.ag, agreement_text: agreementText(b.ag), status: enTerms(b.st),
    ...(ref == null ? {} : { relative_to_period: b.c >= ref ? 'easier within this stretch' : 'harder within this stretch' }),
  };
}
function barOn(C, dn) {
  return C.D.find((b) => b.dn === dn) || C.W.find((b) => b.a <= dn && dn <= b.z) || C.M.find((b) => b.a <= dn && dn <= b.z) || C.Y.find((b) => b.a <= dn && dn <= b.z) || null;
}
function spanWeather(C, a, z, ref) {
  const bs = C.D.filter((b) => b.dn >= a && b.dn <= z);
  if (!bs.length) { const b = barOn(C, a); return b ? weatherOf(b) : null; }
  const avg = bs.reduce((s, b) => s + b.c, 0) / bs.length;
  const w = weatherOf({ ...bs[0], iv: 'D', a, z, o: bs[0].o, c: r1(avg), h: Math.max(...bs.map((b) => b.h)), l: Math.min(...bs.map((b) => b.l)), ag: null, lb: `${ymdOf(a)} to ${ymdOf(z)}` }, ref);
  return { ...w, granularity: 'several days', days: bs.length, falling_days: bs.filter((b) => b.c < b.o).length, headwind_days: bs.filter((b) => b.c < 50).length };
}
const pickItems = (list, want, n = 2) => [...list].sort((a, b) => want < 0 ? a.tone - b.tone : b.tone - a.tone).filter((x) => want < 0 ? x.tone <= 0 : x.tone >= 0).slice(0, n);
// Drop the jargon head before the first colon (the lexicon has both "Head: text" and "Head:text"; 12-08 English run showed "Vipat day day:Traffic jams…")
// English heads run longer than Chinese ones ("Daily cycle Ju Men Hua Ji enters Travel Palace: …"), so allow up to 90 characters before the colon
export const plainLine = (t) => { const s = enTerms(t), m = /^[^:：]{1,90}[:：]\s*/.exec(s); return m ? s.slice(m[0].length) : s; };
const plain = plainLine;

export function linesOf(C, b, n = 3, skip = null) {
  const hard = b.c < 50 || b.c < b.o, out = [], areas = new Set();
  for (const x of [...C.items(b)].sort((p, q) => hard ? p.tone - q.tone : q.tone - p.tone)) {
    const line = plain(x.text);
    if (areas.has(x.area) || /House matters|governs/i.test(line) || (skip && skip.has(line))) continue;
    areas.add(x.area);
    out.push({ ...x, line });
    if (out.length >= n) break;
  }
  return out;
}
function linesChain(C, dn) {
  const got = new Map();
  for (const b of C.D) {
    if (b.dn > dn) break;
    const skip = new Set([...(got.get(b.dn - 1) || []), ...(got.get(b.dn - 2) || [])]);
    let lines = linesOf(C, b, 3, skip);
    if (!lines.length) lines = linesOf(C, b);
    got.set(b.dn, lines.map((x) => x.line));
    if (b.dn === dn) return lines;
  }
  return null;
}

export function dayLines(J, date, { now, pack } = {}) {
  if (!isDate(date)) throw Error('REPORT_CONFIG_INVALID');
  const C = chartOf(J, { now, pack }), b = C.D.find((x) => x.dn === dnOf(date));
  if (!b) throw Error('DAY_NOT_IN_KLINE');
  return { date, weather: weatherOf(b), chart_lines: linesChain(C, b.dn).map((x) => ({ system: x.system, area: x.area, line: x.line })) };
}

const tally = (a) => ({ total: a.length, yes: a.filter((c) => c.verdict === 'yes').length, partly: a.filter((c) => c.verdict === 'partly').length, no: a.filter((c) => c.verdict === 'no').length });

export function lifeReview(J, log, { from, to, now, pack } = {}) {
  if (!isDate(from) || !isDate(to) || from > to) throw Error('REPORT_CONFIG_INVALID');
  if (!log || !Array.isArray(log.entries) || !Array.isArray(log.rules)) throw Error('LOG_INVALID');
  const C = chartOf(J, { now, pack });
  const A = dnOf(from), Z = dnOf(to), T = C.now, Zp = Math.min(Z, T);
  if (Z - A > 3 * 366) throw Error('REPORT_CONFIG_INVALID');
  const dIn = C.D.filter((b) => b.dn >= A && b.dn <= Z);
  const iv = Z - A <= 92 && dIn.length ? 'D' : Z - A <= 731 ? 'M' : 'Y';
  const strip = iv === 'D' ? dIn : C[iv].filter((b) => b.z >= A && b.a <= Z);
  const ref = median(strip.filter((b) => b.a <= T).map((b) => b.c));
  const entries = log.entries.filter((e) => (e.until || e.date) >= from && e.date <= to);
  const logged = new Set(entries.flatMap((e) => { const a = dnOf(e.date), z = e.until ? dnOf(e.until) : a, out = []; for (let d = a; d <= z; d++) out.push(d); return out; }));
  const items = entries.map((e) => {
    const dn = dnOf(e.date), b = barOn(C, dn), weather = e.until ? spanWeather(C, dn, dnOf(e.until), ref) : b ? weatherOf(b, b.iv === 'D' ? ref : null) : null;
    const box = !weather || !e.kept || e.kept === 'unsure' ? 'unclassified' : `${weather.weather}-${e.kept}`;
    const same = !e.until && b && b.iv === 'D' && e.area ? C.items(b).filter((x) => x.area === e.area).slice(0, 2) : [];
    return { id: e.id, date: e.date, ...(e.until ? { until: e.until } : {}), what: e.what, decision: e.decision || '', kept: e.kept || '', area: e.area || '', source: e.source, ...(e.tagged ? { tagged: true, feel: e.feel, size: e.size, when: e.when } : {}), weather, box, chart_lines_for_area: same };
  });
  const boxes = { 'tailwind-followed': [], 'tailwind-skipped': [], 'headwind-followed': [], 'headwind-skipped': [], unclassified: [] };
  for (const x of items) boxes[x.box].push(x.id);
  const pastD = C.D.filter((b) => b.dn >= A && b.dn <= Zp), heads = pastD.filter((b) => b.c < 50);
  const records = { days: Math.max(0, Zp - A + 1), logged_days: new Set([...logged].filter((d) => d <= Zp)).size, chart_days: pastD.length, headwind_days: heads.length, logged_headwind_days: heads.filter((b) => logged.has(b.dn)).length };
  const isHead = (x) => x.weather && x.weather.weather === 'headwind';
  const dec = items.filter((x) => x.decision), skipped = items.filter((x) => x.kept === 'skipped'), followed = items.filter((x) => x.kept === 'followed');
  const patterns = {
    decisions: { total: dec.length, in_headwind: dec.filter(isHead).length, on_falling_days: dec.filter((x) => x.weather && x.weather.direction === 'falling').length },
    skipped: { total: skipped.length, in_headwind: skipped.filter(isHead).length },
    followed: { total: followed.length, in_headwind: followed.filter(isHead).length },
    headwind_share: pastD.length ? Math.round(heads.length / pastD.length * 100) : null,
  };
  const candidates = pastD.filter((b) => !logged.has(b.dn)), picks = [], picked = new Set();
  const add = (b, why) => {
    if (!b || picked.has(b.dn) || picks.length >= 3) return;
    picked.add(b.dn);
    const weather = weatherOf(b, ref), hard = weather.weather === 'headwind' || weather.direction === 'falling';
    picks.push({ date: ymdOf(b.dn), reason: why, weather, chart_lines: pickItems(C.items(b), hard ? -1 : 1) });
  };
  add([...candidates].filter((b) => b.o - b.c > 0).sort((x, y) => (y.o - y.c) - (x.o - x.c))[0], 'the biggest fall in this stretch');
  const deep = [...candidates].sort((x, y) => x.c - y.c).find((b) => !picked.has(b.dn));
  add(deep, deep && deep.c < 50 ? 'the strongest headwind in this stretch' : 'the lowest close in this stretch');
  const prev = (b) => C.D.find((x) => x.dn === b.dn - 1);
  const turn = candidates.find((b) => { const p = prev(b); return p && zoneOf(p) !== zoneOf(b); });
  add(turn, turn ? (zoneOf(turn) === 'tailwind' ? 'the turn from headwind to tailwind' : 'the turn from tailwind to headwind') : '');
  const nextD = C.D.filter((b) => b.dn > T && b.dn <= T + 14);
  const best = [...nextD].sort((x, y) => y.c - x.c)[0], hardest = [...nextD].sort((x, y) => x.c - y.c)[0];
  const nextM = C.M.filter((b) => b.a > T).slice(0, 2);
  const ahead = {
    two_weeks: nextD.length ? {
      days: nextD.length, tailwind_days: nextD.filter((b) => b.c >= 50).length,
      wind_changes: nextD.filter((b) => { const p = prev(b); return p && zoneOf(p) !== zoneOf(b); }).map((b) => ymdOf(b.dn)),
      easiest: best ? { date: ymdOf(best.dn), weather: weatherOf(best), chart_lines: pickItems(C.items(best), 1) } : null,
      hardest: hardest ? { date: ymdOf(hardest.dn), weather: weatherOf(hardest), chart_lines: pickItems(C.items(hardest), -1) } : null,
    } : null,
    months: nextM.map((b) => ({ weather: weatherOf(b), chart_lines: pickItems(C.items(b), b.c >= 50 ? 1 : -1) })),
  };
  const CK = (log.checks || []).filter((c) => c.date >= from && c.date <= to);
  const checks = { ...tally(CK), by_system: Object.fromEntries([...new Set(CK.map((c) => c.system || 'not recorded'))].map((k) => [k, tally(CK.filter((c) => (c.system || 'not recorded') === k))])) };
  const PL = (log.plans || []).filter((p) => p.date >= from && p.date <= to);
  const plans = {
    total: PL.length, followed: PL.filter((p) => p.did === 'followed').length, changed: PL.filter((p) => p.did === 'changed').length,
    skipped: PL.filter((p) => p.did === 'skipped').length, pending: PL.filter((p) => !p.result).length,
    agree: PL.filter((p) => p.own === 'agree').length, disagree: PL.filter((p) => p.own === 'disagree').length,
    items: PL.map((p) => ({ date: p.date, plan: p.plan, advice: p.advice || '', did: p.did || '', result: p.result || '', own: p.own || '', next: p.next || '' })),
  };
  const allDays = new Set((log.entries || []).filter((e) => e.date <= ymdOf(T)).map((e) => e.date)).size;
  const TIERS = [[7, 'your first weekly review and first breakthrough'], [30, 'patterns confirmed; see which parts of the chart fit you best'], [90, 'your own forecast: reminders built on your patterns'], [365, 'your yearbook: how you dealt with the world this year']];
  const nextTier = TIERS.find(([n]) => allDays < n) || null;
  const thickness = { logged_days: allDays, unlocked: TIERS.filter(([n]) => allDays >= n).map(([days, unlock]) => ({ days, unlock })), next: nextTier ? { days: nextTier[0], unlock: nextTier[1], remaining: nextTier[0] - allDays } : null };
  const byArea = {}; for (const c of CK) (byArea[c.area || 'not recorded'] ||= []).push(c);
  const fit = Object.entries(byArea).map(([area, a]) => ({ area, ...tally(a), fit: Math.round((a.filter((c) => c.verdict === 'yes').length + 0.5 * a.filter((c) => c.verdict === 'partly').length) / a.length * 100) })).sort((x, y) => y.fit - x.fit || y.total - x.total);
  const seen = { seen_before: CK.filter((c) => c.seen_before).length, not_seen_before: CK.filter((c) => !c.seen_before).length };
  const notes = CK.filter((c) => c.note).map((c) => ({ date: c.date, area: c.area || '', chart_line: plain(c.line), verdict: c.verdict, note: c.note }));
  const pile = {};
  for (const x of items) {
    if (!x.weather) continue;
    const k = `${x.weather.weather} · ${x.weather.direction}`;
    (pile[k] ||= []).push(`${x.date} ${x.area || ''}: ${x.what}${x.decision ? ` (decision: ${x.decision})` : ''}`);
  }
  const weather_groups = Object.entries(pile).map(([weather, entries]) => ({ weather, count: entries.length, entries }));
  const span = Z - A + 1, pf = ymdOf(A - span), pt = ymdOf(A - 1);
  const PE = (log.entries || []).filter((e) => e.date >= pf && e.date <= pt), PP = (log.plans || []).filter((p) => p.date >= pf && p.date <= pt);
  const previous_period = {
    start: pf, end: pt, logged_days: new Set(PE.map((e) => e.date)).size, entries: PE.length, plans: PP.length,
    followed_or_changed: PP.filter((p) => p.did === 'followed' || p.did === 'changed').length,
    notes: PE.map((e) => `${e.date} ${e.area || ''}: ${e.what}${e.decision ? ` (decision: ${e.decision})` : ''}`),
  };
  // How it went: labelled events scored by life_score.mjs, on the same ruler as the weather, so the user can see which days they carried themselves
  const byDn = new Map(C.D.map((b) => [b.dn, b]));
  const days = scoreDays(log.entries, { from, to: ymdOf(Zp) }).map((s) => {
    const b = byDn.get(dnOf(s.date)), wind = b ? zoneOf(b) : '', self = s.close > 50 ? 'up' : s.close < 50 ? 'down' : 'normal';
    return { ...s, weather_close: b ? b.c : null, weather: wind, self, kind: wind && self !== 'normal' ? `${wind}-${self}` : '' };
  });
  const kinds = Object.fromEntries(['headwind-up', 'tailwind-up', 'tailwind-down', 'headwind-down'].map((k) => [k, days.filter((x) => x.kind === k).map((x) => x.date)]));
  const top = [...days].sort((a, b) => b.close - a.close || a.date.localeCompare(b.date));
  const whatOn = (day) => items.filter((x) => x.date <= day && (x.until || x.date) >= day && scoreItem(x) != null).map((x) => x.what);
  const mean = (a) => a.length ? r1(a.reduce((x, y) => x + y, 0) / a.length) : null, end = (x) => ({ date: x.date, close: x.close, what: whatOn(x.date) });
  const lived = days.length ? { days: days.length, each: days, kinds, average: mean(days.map((x) => x.close)), weather_average: mean(days.filter((x) => x.weather_close != null).map((x) => x.weather_close)), best: end(top[0]), hardest: end(top[top.length - 1]) } : null;
  return {
    schema: REVIEW_SCHEMA, lived, period: { start: from, end: to, today: ymdOf(T) }, checks, plans, thickness, fit, seen, notes, weather_groups, previous_period,
    granularity: IVN[iv], weather: strip.map((b) => ({ ...weatherOf(b, b.a <= T ? ref : null), logged: [...logged].some((d) => d >= b.a && d <= b.z) })),
    items, boxes, records, patterns, days_to_ask: picks, ahead, rules: log.rules.map((r) => r.rule),
    definitions: { weather: 'A close at or above the normal line of 50 is tailwind; below 50 is headwind. A close above the open is rising; below it is falling.', relative_to_period: 'Compared with the median close of elapsed bars in this stretch.', boxes: 'Tailwind or headwind, crossed with whether the user says they followed or skipped their own rule. Unsure stays unclassified.', days_to_ask: 'Unlogged past days with the biggest fall, strongest headwind, or a change of wind.' },
  };
}

export async function main(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i++) {
    if (!['--kline', '--log', '--from', '--to', '--out', '--day'].includes(argv[i]) || argv[i + 1] == null) throw Error('REPORT_CONFIG_INVALID');
    f[argv[i]] = argv[++i];
  }
  const now = process.env.XJ_NOW ? +process.env.XJ_NOW : undefined;
  if (f['--day']) {
    if (!f['--kline']) throw Error('REPORT_CONFIG_INVALID');
    process.stdout.write(JSON.stringify(dayLines(await readPrivateJSON(f['--kline'], 32 * 1048576), f['--day'], { now })) + '\n');
    return;
  }
  if (!f['--kline'] || !f['--log'] || !f['--from'] || !f['--to'] || !f['--out']) throw Error('REPORT_CONFIG_INVALID');
  if (existsSync(f['--out'])) throw Error('OUTPUT_EXISTS');
  const review = lifeReview(await readPrivateJSON(f['--kline'], 32 * 1048576), await readLog(f['--log']), { from: f['--from'], to: f['--to'], now });
  await writePrivateText(f['--out'], JSON.stringify(review));
  console.log('LIFE_REVIEW_SAVED');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv.slice(2)).catch((e) => {
    const code = /^[A-Z_]+$/.test(e.message) ? e.message : 'INTERNAL';
    console.error(code);
    process.exit(code === 'INTERNAL' ? 1 : 2);
  });
}
