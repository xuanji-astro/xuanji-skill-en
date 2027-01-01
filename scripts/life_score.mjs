#!/usr/bin/env node
// K-Line Diary: scores the "as you lived it" bar. The user just talks; their AI only labels each event
// (good or bad, how big, when), and the score is worked out here with fixed weights. The user never rates anything.
// Same ruler and same bar shape as the Life K-Line (0 to 100, normal line at 50):
//   one event: good sits above 50, bad below; small 8, medium 16, big 28. Neutral events carry no score.
//   one day: close = average of that day's events with one extra 50 mixed in, so one small thing does not become the whole day;
//            high and low = the best and the worst event; open = the last logged close.
//   Days with no entry stay empty and are never filled with the normal line. A day with only neutral events is a plain 50.
// SPDX-License-Identifier: Apache-2.0
export const FEEL = ['good', 'bad'];
export const SIZE = { small: 8, medium: 16, big: 28 };
export const WHEN = ['morning', 'afternoon', 'evening', 'all day'];
const r1 = (v) => Math.round(v * 10) / 10;
const DAY = 864e5, dn = (s) => Date.parse(s + 'T00:00:00Z') / DAY, ymd = (n) => new Date(n * DAY).toISOString().slice(0, 10);

export const scoreItem = (x) => (x && FEEL.includes(x.feel) && SIZE[x.size] ? 50 + (x.feel === 'good' ? 1 : -1) * SIZE[x.size] : null);
export function scoreBar(items, prev) {
  const v = items.map(scoreItem).filter((x) => x != null), close = r1((50 + v.reduce((a, b) => a + b, 0)) / (1 + v.length)), open = prev == null ? 50 : prev;
  return { open, high: Math.max(open, close, ...v), low: Math.min(open, close, ...v), close, count: v.length };
}
// Diary to one bar per day. Only labelled entries count (tagged: true, even when neutral); older unlabelled entries carry no score.
export function scoreDays(entries, { from = null, to = null } = {}) {
  const by = new Map();
  for (const e of entries || []) {
    if (!e.tagged) continue;
    const a = dn(e.date), z = e.until ? dn(e.until) : a;
    for (let d = a; d <= z && d - a < 31; d++) { if (!by.has(d)) by.set(d, []); by.get(d).push(e); }
  }
  const out = []; let prev = null;
  for (const d of [...by.keys()].sort((x, y) => x - y)) {
    const b = scoreBar(by.get(d), prev); prev = b.close;
    const day = ymd(d); if ((from && day < from) || (to && day > to)) continue;
    out.push({ date: day, ...b });
  }
  return out;
}
// Past years the user talked about: one dot per year, no bar. Several events in one year are averaged; the last short label is shown.
export function scoreYears(years) {
  const by = new Map();
  for (const y of years || []) { if (scoreItem(y) == null) continue; if (!by.has(y.year)) by.set(y.year, []); by.get(y.year).push(y); }
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([year, L]) => ({ year, close: scoreBar(L, null).close, short: L[L.length - 1].short, what: L.map((x) => x.what) }));
}
