// K-Line Diary review rules for the six AI-written paragraphs.
// SPDX-License-Identifier: Apache-2.0
export const PARAS = 6;
export const LIM = 150;

const BAD = [
  [/\b(?:lucky|unlucky|auspicious|inauspicious|doomed|curse|jinx|disaster|misfortune)\b/i, 'avoid fate language; describe tailwind, headwind, and the user’s actions'],
  [/\b(?:accurate|accuracy|proven|came true|predicted correctly)\b/i, 'do not make accuracy claims'],
  [/\b(?:will definitely|certainly will|guaranteed)\b/i, 'do not guarantee future results'],
  [/[—–]/, 'do not use em or en dashes'],
  [/\bnot\b[^.!?\n]{0,80}\bbut (?:rather|instead)\b/i, 'write the point directly instead of using a “not X but rather Y” contrast'],   // same strictness as the Chinese rule (不是……而是); ordinary “not sure, but” passes
  [/\bit (?:isn't|is not)\b[^.!?\n]{0,80}\bit(?:'s| is)\b/i, 'write the point directly instead of using an “it isn’t X, it’s Y” contrast'],
];

const MONTHS = { jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12 };
const md = (s) => [+s.slice(5, 7), +s.slice(8, 10)];

function mentionedDates(text) {
  const out = [];
  const named = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/gi;
  for (const m of String(text).matchAll(named)) out.push({ month: MONTHS[m[1].toLowerCase().replace('.', '')], day: +m[2], raw: m[0] });
  const numeric = /\b(\d{1,2})\/(\d{1,2})\b/g;
  for (const m of String(text).matchAll(numeric)) out.push({ month: +m[1], day: +m[2], raw: m[0] });
  const iso = /\b20\d{2}-(\d{1,2})-(\d{1,2})\b/g;   // 12-08 Claude Code wrote "2026-12-16" and slipped past the check
  for (const m of String(text).matchAll(iso)) out.push({ month: +m[1], day: +m[2], raw: m[0] });
  const ordinal = /\bthe\s+(\d{1,2})(?:st|nd|rd|th)\b/gi;
  for (const m of String(text).matchAll(ordinal)) out.push({ month: 0, day: +m[1], raw: m[0] });
  return out;
}

function dateHits(paras, R) {
  if (!R || !R.period) return [];
  const logged = [...(R.items || []).map((x) => x.date), ...((R.plans && R.plans.items) || []).map((x) => x.date)].map(md);
  const t0 = Date.parse(R.period.today + 'T00:00:00Z'), future = [];
  for (let i = 1; i <= 62; i++) future.push(md(new Date(t0 + i * 864e5).toISOString().slice(0, 10)));
  const ok = (list, month, day) => list.some(([m, d]) => d === day && (!month || m === month));
  const out = [];
  for (const [i, allowed, why] of [[1, logged, 'that day was not logged, so it cannot be used as evidence'], [2, logged, 'that day was not logged, so it cannot be used as evidence'], [3, [...logged, ...future], 'that date is neither logged nor within the next 62 days'], [4, [...logged, ...future], 'that date is neither logged nor within the next 62 days']]) {
    for (const hit of mentionedDates(paras[i] || '')) if (!ok(allowed, hit.month, hit.day)) out.push(`paragraph ${i + 1} mentions "${hit.raw}": ${why}`);
  }
  return out;
}

const wordCount = (s) => (String(s).replace(/\*\*/g, '').match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) || []).length;

export function checkLifeConclusions(paras, R = null) {
  const hits = [];
  if (!Array.isArray(paras) || paras.length !== PARAS) hits.push(`exactly ${PARAS} paragraphs are required (found ${Array.isArray(paras) ? paras.length : 0})`);
  for (const [i, p] of (Array.isArray(paras) ? paras : []).entries()) {
    const text = String(p || '').trim();
    if (!text) { hits.push(`paragraph ${i + 1} is empty`); continue; }
    const words = wordCount(text);
    if (words > LIM) hits.push(`paragraph ${i + 1} has ${words} words; maximum ${LIM}`);
    if ((text.match(/\*\*/g) || []).length % 2) hits.push(`paragraph ${i + 1} has an unclosed ** emphasis marker`);
    for (const [re, why] of BAD) {
      const m = text.match(re);
      if (m) hits.push(`paragraph ${i + 1} contains "${m[0]}": ${why}`);
    }
  }
  if (Array.isArray(paras) && paras.length === PARAS) hits.push(...dateHits(paras, R));
  return hits;
}

export function splitConclusions(text) {
  return String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map((x) => x.trim())
    .filter((x) => x && !x.startsWith('```') && !/^#{1,6}\s/.test(x))
    .map((x) => x.replace(/^\s*(?:\d+[.)]|[-•]|\*(?!\*))\s*/, ''));
}
