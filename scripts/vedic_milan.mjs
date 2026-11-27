#!/usr/bin/env node
// Vedic compatibility (Milan, the North Indian eight-factor 36-point match): reads two vedic.json files saved by
// client.mjs vedic, scores the eight kootas, both Manglik positions and the common cancellations, writes milan.json.
// Local only, no network; both charts need a birth time (Vedic charts cannot be cast without one).
// Usage: node vedic_milan.mjs --a vedic.json --b vedic_ta.json --sex-a female|male --sex-b female|male [--relation friend] --out milan.json
// Rules v2: checked factor by factor against Prokerala and AstroSage on 20 fabricated pairs (160 cells); v1 is void.
// Output strings are English; the same algorithm (milanOf) serves the Chinese edition, keep both in sync.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0
import { existsSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readPrivateJSON, writePrivateText, reasonOf } from './private_files.mjs';
import { safeData } from './client.mjs';

const SIGN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const PLANET = { sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn' };
const NAK = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const VARNA = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };
const VASHYA = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];
const VASHYA_T = [[2, 1, 1, 0.5, 1], [1, 2, 0.5, 0, 0], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]];   // rows = boy, columns = girl (v2: Manava x Keeta 1 -> 0)
const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
const YONI_T = [   // full Saravali table, rows = girl, columns = boy (v2: Deer row Horse column 3 -> 1; anchors Horse girl x Deer boy = 3, Deer girl x Horse boy = 1)
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]];
YONI_T[10][0] = 1;   // Deer girl x Horse boy (a common transcript prints 3 here; the Saravali table says 1)
const GANA = ['Deva', 'Manushya', 'Rakshasa'];
const GANA_T = [[6, 6, 0], [5, 6, 0], [1, 0, 6]];   // rows = boy, columns = girl (v2: Deva boy x Rakshasa girl 1 -> 0; Rakshasa boy x Deva girl stays 1, asymmetric)
const NADI = ['Adi', 'Madhya', 'Antya'];
const MAITRI = { ff: 5, fn: 4, nn: 3, fe: 1, ne: 0.5, ee: 0 };
const REASON = { same_sign_diff_nak: 'same Moon sign, different nakshatras', same_nak_diff_sign: 'same nakshatra across two Moon signs', same_nak_diff_pada: 'same nakshatra, different quarters', same_lord: 'both Moon signs share the same ruling planet', lords_friends: 'the two Moon-sign rulers are mutual friends', mars_own: 'Mars in its own sign (Aries, Scorpio)', mars_exalted: 'Mars exalted (Capricorn)', jupiter_on_mars: 'Jupiter conjunct or aspecting Mars' };

function person(c) {
  const a = c.avakahada, m = c.moon, g = c.manglik, mars = c.planets.mars, jup = c.planets.jupiter;
  // Manglik (v2): raw if Mars falls in house 1, 2, 4, 7, 8 or 12 from any of Ascendant, Moon, Venus;
  // Mars in own sign or exalted cancels individually; Jupiter conjunct or aspecting Mars is recorded as mitigation only
  const raw = !!(g.from_lagna || g.from_moon || g.from_venus), codes = [];
  if (mars.sign === 0 || mars.sign === 7) codes.push('mars_own');
  if (mars.sign === 9) codes.push('mars_exalted');
  const jd = (mars.sign - jup.sign + 12) % 12 + 1;
  return { sign: m.sign, nak: m.nak, pada: m.pada, varna: a.varna, vashya: a.vashya, yoni: a.yoni, gana: a.gana, nadi: a.nadi,
    manglik: { from_lagna: !!g.from_lagna, from_moon: !!g.from_moon, from_venus: !!g.from_venus, house_from_lagna: g.house_from_lagna, house_from_moon: g.house_from_moon, house_from_venus: g.house_from_venus,
      raw, cancel: raw ? codes : [], effective: raw && !codes.length, mitigation: raw && [1, 5, 7, 9].includes(jd) ? ['jupiter_on_mars'] : [] } };
}
const idx = (list, v) => { const i = list.indexOf(v); if (i < 0) throw Error('VEDIC_INVALID'); return i; };
const taraOK = (from, to) => ![3, 5, 7].includes(((to - from + 27) % 27 + 1) % 9);   // counting from one nakshatra to the other, remainders 3, 5, 7 are inauspicious

// boy/girl is the traditional direction (set by sex for a male-female pair; for same-sex or unstated pairs a = boy side,
// b = girl side, and the result is presented as reference only)
export function milanOf(chartA, chartB, sexA, sexB, natural) {
  const A = person(chartA), B = person(chartB);
  const traditional = (sexA === 'male' && sexB === 'female') || (sexA === 'female' && sexB === 'male');
  const boyIsA = !(sexA === 'female' && sexB === 'male');
  const boy = boyIsA ? A : B, girl = boyIsA ? B : A;
  const nat = natural || chartA.maitri.natural;
  const rel = (x, y) => (x === y ? 'f' : (nat[x] && nat[x][y]) || 'n');
  const k = [];
  // 1 Varna: 1 point when the boy's varna is not lower than the girl's
  k.push({ key: 'varna', name: 'Temperament level (Varna)', max: 1, score: (VARNA[boy.varna] || 0) >= (VARNA[girl.varna] || 0) ? 1 : 0 });
  // 2 Vashya
  k.push({ key: 'vashya', name: 'Shared rhythm (Vashya)', max: 2, score: VASHYA_T[idx(VASHYA, boy.vashya)][idx(VASHYA, girl.vashya)] });
  // 3 Tara: 1.5 per direction
  k.push({ key: 'tara', name: 'Star harmony (Tara)', max: 3, score: (taraOK(girl.nak, boy.nak) ? 1.5 : 0) + (taraOK(boy.nak, girl.nak) ? 1.5 : 0) });
  // 4 Yoni
  const yb = idx(YONI, boy.yoni), yg = idx(YONI, girl.yoni);
  k.push({ key: 'yoni', name: 'Instinct and intimacy (Yoni)', max: 4, score: YONI_T[yg][yb], a: YONI[idx(YONI, A.yoni)], b: YONI[idx(YONI, B.yoni)] });
  // 5 Graha Maitri: how the two Moon-sign rulers regard each other
  const la = LORD[A.sign], lb = LORD[B.sign];
  const pair = la === lb ? 'ff' : [rel(la, lb), rel(lb, la)].sort((p, q) => 'fne'.indexOf(p) - 'fne'.indexOf(q)).join('');
  k.push({ key: 'maitri', name: 'Mental affinity (Graha Maitri)', max: 5, score: MAITRI[pair], a: PLANET[la], b: PLANET[lb] });
  // 6 Gana
  k.push({ key: 'gana', name: 'Temperament (Gana)', max: 6, score: GANA_T[idx(GANA, boy.gana)][idx(GANA, girl.gana)], a: GANA[idx(GANA, A.gana)], b: GANA[idx(GANA, B.gana)] });
  // 7 Bhakoot: Moon-sign distance; 2-12, 5-9, 6-8 pairings deduct (the same pair counted from either side)
  const d = (B.sign - A.sign + 12) % 12 + 1, bad = [2, 12, 5, 9, 6, 8].includes(d);
  const lordCodes = la === lb ? ['same_lord'] : rel(la, lb) === 'f' && rel(lb, la) === 'f' ? ['lords_friends'] : [];   // mutual friendship requires both directions
  const bhCodes = bad ? lordCodes : [];
  k.push({ key: 'bhakoot', name: 'Family fortune (Bhakoot)', max: 7, score: bad ? 0 : 7, effective_score: bad && !bhCodes.length ? 0 : 7, raw_dosha: bad, effective_dosha: bad && !bhCodes.length, cancellation_reason_codes: bhCodes, apart: d });
  // 8 Nadi
  const sameNadi = A.nadi === B.nadi;
  const naCodes = sameNadi ? [A.sign === B.sign && A.nak !== B.nak ? 'same_sign_diff_nak' : null, A.nak === B.nak && A.sign !== B.sign ? 'same_nak_diff_sign' : null,
    A.nak === B.nak && A.pada !== B.pada ? 'same_nak_diff_pada' : null, ...lordCodes].filter(Boolean) : [];
  k.push({ key: 'nadi', name: 'Constitution (Nadi)', max: 8, score: sameNadi ? 0 : 8, effective_score: sameNadi && !naCodes.length ? 0 : 8, raw_dosha: sameNadi, effective_dosha: sameNadi && !naCodes.length, cancellation_reason_codes: naCodes, a: NADI[idx(NADI, A.nadi)], b: NADI[idx(NADI, B.nadi)] });
  for (const x of k) if (!('effective_score' in x)) x.effective_score = x.score;
  const total = k.reduce((s, x) => s + x.score, 0), total_effective = k.reduce((s, x) => s + x.effective_score, 0);
  const ma = A.manglik.effective, mb = B.manglik.effective;
  return {
    schema: 'xuanji.vedic_milan/0.2',
    roles: { traditional, boy: boyIsA ? 'a' : 'b' },
    a: { moon: SIGN[A.sign], nakshatra: NAK[A.nak - 1], pada: A.pada },
    b: { moon: SIGN[B.sign], nakshatra: NAK[B.nak - 1], pada: B.pada },
    kootas: k, total, total_effective, max: 36,
    band: total >= 33 ? 'very good' : total >= 25 ? 'good' : total >= 18 ? 'average' : 'low',
    manglik: { a: A.manglik, b: B.manglik, pair_cancel: ma && mb,
      verdict: ma && mb ? 'Both still have it after individual cancellations; by pairing convention the two cancel each other out.' : !ma && !mb ? (A.manglik.raw || B.manglik.raw ? 'The affected side is cancelled by individual conditions, so it does not count in the pairing.' : 'Neither side has it.') : 'One side has it and the other does not; common practice treats this as a point to watch.' },
    reasons: REASON,
    conventions: { rules: 'v2_20261025', tables: 'prokerala_astrosage_common_saravali_yoni', manglik: 'lagna_moon_venus_individual_cancel_own_exalted_jupiter_mitigation_only', cancellations: 'raw_and_effective' },
  };
}

// ── relationship-scoped score, past-life karma, birth animals ──
// Same logic as the website Milan tab and the Chinese edition (GROUP, relScore, karmaHits, animalOf); change all together
const GROUP = (rel) => {
  const r = String(rel || '').toLowerCase();
  if (['friend', 'friends', '朋友'].includes(r)) return 'friend';
  if (['family', '家人'].includes(r)) return 'family';
  if (['colleague', 'coworker', 'co-worker', 'partner', 'client', 'customer', 'other', 'stranger', '同事', '合伙', '客户', '其他', '路人'].includes(r)) return 'other';
  return 'love';
};
const REL_KEYS = { friend: ['varna', 'vashya', 'tara', 'maitri', 'gana'], family: ['vashya', 'tara', 'maitri', 'gana', 'bhakoot'], other: ['varna', 'vashya', 'tara', 'maitri', 'gana'] };
export function relScore(M, g) {
  const ks = M.kootas.filter((k) => REL_KEYS[g].includes(k.key)), got = ks.reduce((s, k) => s + k.effective_score, 0), max = ks.reduce((s, k) => s + k.max, 0), pct = Math.round(got / max * 100);
  return { keys: REL_KEYS[g], got, max, pct, band: pct >= 85 ? 'very compatible' : pct >= 70 ? 'compatible' : pct >= 55 ? 'workable' : 'takes time' };
}
const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const orbOf = (p, q) => { const x = Math.abs(p - q) % 360; return Math.min(x, 360 - x); };
// One person's seven planets on the other's Ketu/Rahu (within 8 degrees, with Jaimini karaka roles), swapped nodal axes,
// Saturn close to the other's Moon/Sun/Venus, Jupiter/Moon/Venus in the other's 12th/9th/5th house (counted from both Ascendant and Moon), same Atmakaraka
export function karmaHits(rA, rB) {
  const H = [], P = { a: rA, b: rB }, role = (r, p) => Object.keys(r.karakas || {}).find((k) => r.karakas[k] === p) || '';
  for (const [x, y] of [['a', 'b'], ['b', 'a']]) {
    const X = P[x], Y = P[y];
    for (const p of SEVEN) {
      for (const nd of ['ketu', 'rahu']) { const o = orbOf(X.planets[p].lon, Y.planets[nd].lon); if (o <= 8) H.push({ type: nd, from: x, planet: p, role: role(X, p), orb: +o.toFixed(1) }); }
    }
    if (x === 'a') { const o = orbOf(X.planets.rahu.lon, Y.planets.ketu.lon); if (o <= 8) H.push({ type: 'flip', orb: +o.toFixed(1) }); }
    for (const t of ['moon', 'sun', 'venus']) { const o = orbOf(X.planets.saturn.lon, Y.planets[t].lon); if (o <= 8) H.push({ type: 'saturn', from: x, to: t, orb: +o.toFixed(1) }); }
    for (const p of ['jupiter', 'moon', 'venus']) {
      const hs = [['lagna', Y.asc.sign], ['moon', Y.planets.moon.sign]].map(([base, s]) => ({ base, house: (X.planets[p].sign - s + 12) % 12 + 1 })).filter((h) => [12, 9, 5].includes(h.house));
      if (hs.length) H.push({ type: 'house', from: x, planet: p, at: hs });
    }
  }
  if (rA.karakas && rB.karakas && rA.karakas.AK && rA.karakas.AK === rB.karakas.AK) H.push({ type: 'same_ak', planet: rA.karakas.AK });
  return H;
}
// Birth animals carry no gender (it reads like an insult in Chinese); English name plus Chinese name
export const animalOf = (r) => { const i = YONI.indexOf(r.avakahada.yoni); return { en: YONI[i], nakshatra: NAK[r.moon.nak - 1] }; };
const BIG_CAT = ['Lion', 'Tiger', 'Cat'];
function animalPairKind(a, b) {
  if (a === b) return 'same';
  if (BIG_CAT.includes(a) && BIG_CAT.includes(b)) return 'big_cats';
  const ia = YONI.indexOf(a), ib = YONI.indexOf(b), s = Math.max(YONI_T[ia][ib], YONI_T[ib][ia]);
  return s >= 3 ? 'friendly' : s === 2 ? 'different' : s === 1 ? 'complement' : 'rivals';
}

const FLAGS = ['--a', '--b', '--sex-a', '--sex-b', '--out', '--relation'];
export async function main(args) {
  const f = {};
  for (let i = 0; i < args.length; i += 2) { const k = args[i], v = args[i + 1]; if (!FLAGS.includes(k) || !v || v.startsWith('--') || f[k]) throw Error('MILAN_CONFIG_INVALID'); f[k] = v; }
  if (!f['--a'] || !f['--b'] || !f['--out'] || !/\.json$/i.test(f['--out'])) throw Error('MILAN_CONFIG_INVALID');
  for (const s of [f['--sex-a'], f['--sex-b']]) if (s && !['male', 'female'].includes(s)) throw Error('MILAN_CONFIG_INVALID');
  if (existsSync(f['--out'])) throw Error('OUTPUT_EXISTS');
  const va = await readPrivateJSON(f['--a'], 524288), vb = await readPrivateJSON(f['--b'], 524288);
  for (const v of [va, vb]) {
    try { safeData(v); } catch { throw Error('VEDIC_INVALID'); }
    if (!v || v.schema !== 'xuanji.vedic/0.1') throw Error('VEDIC_INVALID');
    if (v.status === 'time_unknown') throw Error('VEDIC_TIME_UNKNOWN');   // one side has no birth time: no Vedic match, regular compatibility still fine
    if (v.status !== 'ok' || !v.chart || !v.chart.avakahada || !v.chart.moon || !v.chart.manglik || !v.chart.maitri) throw Error('VEDIC_INVALID');
  }
  let out;
  try {
    out = milanOf(va.chart, vb.chart, f['--sex-a'], f['--sex-b']);
    const rel = f['--relation'] || '', g = GROUP(rel), aa = animalOf(va.chart), ab = animalOf(vb.chart);
    out.relation = { label: rel || 'not stated', group: g };   // unstated relation defaults to the marriage reading (raw 36 points)
    if (g !== 'love') out.rel_score = relScore(out, g);
    out.karma = karmaHits(va.chart, vb.chart);
    out.animals = { a: aa, b: ab, pair: animalPairKind(aa.en, ab.en) };
  } catch { throw Error('VEDIC_INVALID'); }
  await writePrivateText(f['--out'], JSON.stringify(out, null, 1));
  console.log('MILAN_SAVED');
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main(process.argv.slice(2)).catch((e) => {
  const allowed = ['MILAN_CONFIG_INVALID', 'PRIVATE_FILE_INVALID', 'OUTPUT_EXISTS', 'VEDIC_INVALID', 'VEDIC_TIME_UNKNOWN'];
  console.error(allowed.includes(e.message) ? e.message : 'MILAN_FAILED'); const w = reasonOf(e); if (w) console.error('WINDOWS_REASON ' + w); process.exitCode = 1;
});
