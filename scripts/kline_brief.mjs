#!/usr/bin/env node
// Life K-Line: run before writing readings. Without --part: prints writing rules, formats, and the list of bars to write; with --part 01-dayun.json: prints only that part's bars and chart factors.
// Usage: node kline_brief.mjs kline.json [--part 01-dayun.json|02-years.json|03-months.json|04-days.json [--out brief-02-years.json]]
// Outputs no birth date, time, or place; factors contain scrubbed chart placements, and life stage is given only as a broad band.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readPrivateJSON, writePrivateText, reasonOf } from './private_files.mjs';
import { packKline, checkKline } from './kline_pack.mjs';
import { pickBars } from './kline_vm.mjs';
import { LIM } from './kline_rules.mjs';

const STATE_MAP = { 已过: 'Past', 正在走: 'Current', 往后: 'Ahead', Past: 'Past', Current: 'Current', Ahead: 'Ahead' };

export const PARTS = [
  { file: '01-dayun.json', lv: 'DY', name: 'Each decade cycle (one bar per 10 years)' },
  { file: '02-years.json', lv: 'Y', name: 'From 3 years ago to 7 years ahead (one bar per year)' },
  { file: '03-months.json', lv: 'M', name: 'Six solar-term months starting from the current month (one bar per solar-term month)' },
  { file: '04-days.json', lv: 'D', name: 'Seven days starting today (one bar per day)' },
];

const ITEM = '{"tag": "1–2 words, e.g. Work, Income, Relationships, Home, Health, Learning, Friends, Travel, Moving, Speaking, Mood", "takeaway": "≤18 words", "goodFor": "≤10 words; empty if none or Past", "watchFor": "≤10 words; empty if none or Past", "checkAgainst": "≤14 words; Past bars only, empty otherwise", "evidence": {"BaZi": "≤18 words, keep technical terms, empty if this system does not point here", "ZiWei": "", "Western": "", "Vedic": ""}}';
const SETS = '"systems": {"BaZi": {"plain": "≤18 words", "terms": "≤20 words"}, "ZiWei": {"plain": "", "terms": ""}, "Western": {"plain": "", "terms": ""}, "Vedic": {"plain": "", "terms": ""}}';
const PICK = (a, b, who, src) => `"${a}": [{"${who}": ${src}, "takeaway": "≤14 words", "evidence": "≤18 words, keep technical terms"}], "${b}": [same shape]`;

const STYLE_NOTE = 'Rules: plain, grounded, gentle English; no luck or certainty words; no trading/investing terms or named tickers/coins; use "partner" (not husband/wife/boyfriend/girlfriend); mention children only with "if you have children"; gentle health notes with no diagnosis; if mentioning a two-hour block, include clock times (e.g. "Hai double-hour (20:40–22:40)").';

export const FORMATS = {
  DY: {
    whatToWrite: `mainLine (state first whether the decade sits above or below Baseline (50) and which decade cycle it is out of the total, then describe the arc from early to late years); 3–4 events; 1–3 bestYears and 1–3 hardYears based only on those years' factors and scores; one plain sentence plus one terms line for each of the four systems. ${STYLE_NOTE}`,
    format: `{"<key>": {"mainLine": "≤22 words", "events": [${ITEM}], ${SETS}, ${PICK('bestYears', 'hardYears', 'year', '2031')}}}`,
  },
  Y: {
    whatToWrite: `mainLine; 3–4 events; pick 1–3 bestMonths and 1–3 hardMonths from the given candidates ("month" must copy the candidate label); one plain sentence plus one terms line for each of the four systems. ${STYLE_NOTE}`,
    format: `{"<key>": {"mainLine": "≤22 words", "events": [${ITEM}], ${SETS}, ${PICK('bestMonths', 'hardMonths', 'month', '"<candidate label>"')}}}`,
  },
  M: {
    whatToWrite: `mainLine; 2–3 events; pick 1–3 bestDays and 1–3 hardDays from the given candidates ("day" must copy the candidate label); one plain sentence plus one terms line for each of the four systems. ${STYLE_NOTE}`,
    format: `{"<key>": {"mainLine": "≤22 words", "events": [${ITEM}], ${SETS}, ${PICK('bestDays', 'hardDays', 'day', '"<candidate label>"')}}}`,
  },
  D: {
    whatToWrite: `mainLine; 2–3 events; one plain sentence plus one terms line for each of the four systems. Weekday and lunar date may be used where helpful. ${STYLE_NOTE}`,
    format: `{"<key>": {"mainLine": "≤22 words", "events": [${ITEM}], ${SETS}}}`,
  },
};

export function briefOf(J, { now } = {}) {
  const bad = checkKline(J);
  if (bad) throw Error(bad);
  const { DATA } = packKline(J, {});
  return pickBars(DATA, { now });
}

export async function main(args) {
  let file = null, part = null, save = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--part' && !part && args[i + 1]) part = args[++i];
    else if (a === '--out' && !save && args[i + 1]) save = args[++i];
    else if (!a.startsWith('--') && !file) file = a;
    else throw Error('BRIEF_CONFIG_INVALID');
  }
  if (!file || (part && !PARTS.some((p) => p.file === part))) throw Error('BRIEF_CONFIG_INVALID');
  const J = await readPrivateJSON(file, 32 * 1024 * 1024);
  const { today, out } = briefOf(J);
  if (part) {
    const p = PARTS.find((x) => x.file === part);
    const items = out[p.lv].map((x) => (x && x.状态 && !x.status ? { ...x, status: STATE_MAP[x.状态] || x.状态 } : x));
    const text = JSON.stringify({
      schema: 'xuanji.kline-part/0.1',
      today,
      file: p.file,
      level: p.lv,
      whatToWrite: FORMATS[p.lv].whatToWrite,
      format: FORMATS[p.lv].format,
      wordLimits: LIM,
      items,
    }, null, save ? 1 : 0) + '\n';
    if (save) { await writePrivateText(save, text); console.log('BRIEF_SAVED ' + p.file); return; }
    process.stdout.write(text);
    if (text.length > 20000) console.error('BRIEF_LONG Too long to read at once? Add --out brief-' + p.file + ' to save it in this folder and read it in pieces; do not put it in /tmp or another shared folder');
    return;
  }
  process.stdout.write(JSON.stringify({
    schema: 'xuanji.kline-brief/0.1',
    today,
    wordLimits: LIM,
    parts: PARTS.map((p) => ({
      file: p.file,
      level: p.lv,
      whatItIs: p.name,
      whatToWrite: FORMATS[p.lv].whatToWrite,
      barsToWrite: out[p.lv].map((x) => ({
        key: x.key,
        label: x.label,
        status: STATE_MAP[x.状态 ?? x.status ?? x.state] ?? x.状态 ?? x.status ?? x.state,
      })),
    })),
  }) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(['BRIEF_CONFIG_INVALID', 'KLINE_INVALID', 'KLINE_TIME_UNKNOWN', 'PRIVATE_FILE_INVALID'].includes(e.message) ? e.message : 'BRIEF_FAILED');
    const w = reasonOf(e);
    if (w) console.error('WINDOWS_REASON ' + w);
    process.exitCode = 1;
  });
}
