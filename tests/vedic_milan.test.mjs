// Vedic compatibility (36 points, rules v2): 20 fabricated pairs match the cross-checked expectations factor by factor;
// documented regression anchors; totals add up; doshas and cancellations are recognized; Manglik counts all three bases.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { milanOf } from '../scripts/vedic_milan.mjs';

const raw = JSON.parse(readFileSync(new URL('./fixtures/vedic_sample.json', import.meta.url), 'utf8'));
const base = raw.chart || raw;
const P20 = JSON.parse(readFileSync(new URL('./fixtures/milan_pairs_20.json', import.meta.url), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const by = (m) => Object.fromEntries(m.kootas.map((k) => [k.key, k]));
const NONE = { from_lagna: false, from_moon: false, from_venus: false, house_from_lagna: 3, house_from_moon: 3, house_from_venus: 3 };
// synthetic person: only the fields the 36-point scoring needs
const P = ({ sign = 0, nak = 1, pada = 1, varna = 'Kshatriya', vashya = 'Chatushpada', yoni = 'Horse', gana = 'Deva', nadi = 'Adi', manglik = NONE, mars = 2, jupiter = 2 } = {}) =>
  ({ moon: { sign, nak, pada }, avakahada: { varna, vashya, yoni, gana, nadi }, manglik, planets: { mars: { sign: mars }, jupiter: { sign: jupiter } }, maitri: { natural: P20.natural } });

test('20 fabricated pairs: all eight factors match the v2 reference (Prokerala 160 cells)', () => {
  assert.equal(P20.pairs.length, 20);
  for (const p of P20.pairs) {
    const m = milanOf({ ...p.female, maitri: { natural: P20.natural } }, { ...p.male, maitri: { natural: P20.natural } }, 'female', 'male');
    const k = by(m);
    for (const [key, v] of Object.entries(p.expect)) assert.equal(k[key].score, v, `pair ${p.id} ${key}`);
    assert.equal(m.total, Object.values(p.expect).reduce((s, x) => s + x, 0), `pair ${p.id} total`);
  }
});

test('anchor: Deva boy x Rakshasa girl Gana = 0, Rakshasa boy x Deva girl = 1 (asymmetric)', () => {
  assert.equal(by(milanOf(P({ gana: 'Rakshasa' }), P({ gana: 'Deva' }), 'female', 'male')).gana.score, 0);
  assert.equal(by(milanOf(P({ gana: 'Deva' }), P({ gana: 'Rakshasa' }), 'female', 'male')).gana.score, 1);
});

test('anchor: Manava (boy) x Keeta (girl) Vashya = 0', () => {
  assert.equal(by(milanOf(P({ vashya: 'Keeta' }), P({ vashya: 'Manava' }), 'female', 'male')).vashya.score, 0);
});

test('anchor: Horse girl x Deer boy Yoni = 3, Deer girl x Horse boy = 1', () => {
  assert.equal(by(milanOf(P({ yoni: 'Horse' }), P({ yoni: 'Deer' }), 'female', 'male')).yoni.score, 3);
  assert.equal(by(milanOf(P({ yoni: 'Deer' }), P({ yoni: 'Horse' }), 'female', 'male')).yoni.score, 1);
});

test('anchor: a Venus-only hit still counts as Manglik, with all three bases kept', () => {
  const venusOnly = { ...NONE, from_venus: true, house_from_venus: 7 };
  const m = milanOf(P({ manglik: venusOnly }), P(), 'female', 'male');
  assert.equal(m.manglik.a.raw, true);
  assert.equal(m.manglik.a.from_venus, true);
  assert.equal(m.manglik.a.house_from_venus, 7);
  assert.match(m.manglik.verdict, /One side has it/);
});

test('anchor: same nakshatra across two Moon signs — Nadi raw 0, effective 8 after cancellation, reason code kept', () => {
  // Punarvasu (7) spans Gemini (2) and Cancer (3); Gemini is ruled by Mercury, Cancer by the Moon — neither same lord
  // nor mutual friends, so only the cross-sign clause applies
  const k = by(milanOf(P({ sign: 2, nak: 7, pada: 3, nadi: 'Adi' }), P({ sign: 3, nak: 7, pada: 4, nadi: 'Adi' }), 'female', 'male')).nadi;
  assert.equal(k.score, 0);
  assert.equal(k.raw_dosha, true);
  assert.ok(k.cancellation_reason_codes.includes('same_nak_diff_sign'));
  assert.equal(k.effective_score, 8);
  assert.equal(k.effective_dosha, false);
});

test('anchor: pair 18 female (1988 daylight saving) has Mars in the 4th from the Ascendant, raw Manglik', () => {
  // 1988-08-10 18:23 Beijing, one hour of DST removed: Sagittarius rising, Mars in Pisces — 4th from Ascendant,
  // 9th from Moon, 10th from Venus
  const her = { from_lagna: true, from_moon: false, from_venus: false, house_from_lagna: 4, house_from_moon: 9, house_from_venus: 10 };
  const m = milanOf(P({ manglik: her, mars: 11, jupiter: 1 }), P(), 'female', 'male');
  assert.equal(m.manglik.a.raw, true);
  assert.equal(m.manglik.a.house_from_lagna, 4);
  assert.deepEqual(m.manglik.a.cancel, []);
});

test('Manglik: own sign and exaltation cancel individually; pair cancellation needs both sides effective; Jupiter only mitigates', () => {
  const on = { ...NONE, from_lagna: true, house_from_lagna: 7 };
  const own = milanOf(P({ manglik: on, mars: 7 }), P(), 'female', 'male').manglik.a;
  assert.deepEqual(own.cancel, ['mars_own']); assert.equal(own.effective, false);
  assert.deepEqual(milanOf(P({ manglik: on, mars: 9 }), P(), 'female', 'male').manglik.a.cancel, ['mars_exalted']);
  const both = milanOf(P({ manglik: on, mars: 2 }), P({ manglik: on, mars: 4 }), 'female', 'male');
  assert.equal(both.manglik.pair_cancel, true); assert.match(both.manglik.verdict, /cancel each other/);
  const mit = milanOf(P({ manglik: on, mars: 2, jupiter: 2 }), P(), 'female', 'male').manglik.a;
  assert.deepEqual(mit.mitigation, ['jupiter_on_mars']); assert.equal(mit.effective, true);
  assert.match(milanOf(P(), P(), 'female', 'male').manglik.verdict, /Neither side/);
});

test('same chart against itself: same Nadi raw 0, cancelled to 8 by the shared ruler; same-sign Bhakoot not deducted', () => {
  const k = by(milanOf(base, base, 'female', 'male'));
  assert.equal(k.nadi.score, 0); assert.equal(k.nadi.effective_score, 8);
  assert.ok(k.nadi.cancellation_reason_codes.includes('same_lord'));
  assert.equal(k.bhakoot.score, 7); assert.equal(k.bhakoot.raw_dosha, false);
});

test('every factor stays within its maximum; raw and effective totals stay within 0–36', () => {
  for (let s = 0; s < 12; s++) for (const nak of [1, 9, 14, 20, 27]) {
    const b = clone(base); b.moon = { ...b.moon, sign: s, nak };
    const m = milanOf(base, b, 'female', 'male');
    for (const k of m.kootas) assert.ok(k.score >= 0 && k.score <= k.max && k.effective_score >= k.score && k.effective_score <= k.max, k.key);
    assert.ok(m.total >= 0 && m.total <= m.total_effective && m.total_effective <= 36);
  }
});

test('2-12, 5-9, 6-8 Moon-sign distances deduct Bhakoot (raw)', () => {
  for (const [d, bad] of [[2, true], [12, true], [5, true], [9, true], [6, true], [8, true], [1, false], [3, false], [7, false]]) {
    const b = clone(base); b.moon = { ...b.moon, sign: (base.moon.sign + d - 1) % 12 };
    assert.equal(by(milanOf(base, b, 'female', 'male')).bhakoot.raw_dosha, bad, 'apart ' + d);
  }
});

test('male-female pairs set the direction by sex; same-sex or unstated pairs are marked as reference only', () => {
  assert.equal(milanOf(base, base, 'female', 'male').roles.traditional, true);
  assert.equal(milanOf(base, base, 'female', 'male').roles.boy, 'b');
  assert.equal(milanOf(base, base, 'male', 'female').roles.boy, 'a');
  assert.equal(milanOf(base, base, 'female', 'female').roles.traditional, false);
  assert.equal(milanOf(base, base, undefined, undefined).roles.traditional, false);
});

test('output never contains caste names', () => {
  const s = JSON.stringify(milanOf(base, base, 'female', 'male'));
  for (const w of ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', '婆罗门', '刹帝利', '吠舍', '首陀罗']) assert.ok(!s.includes(w), w);
});

test('output strings are English, no Chinese characters', () => {
  const s = JSON.stringify(milanOf(base, base, 'female', 'male'));
  assert.ok(!/[\u4e00-\u9fff]/.test(s));
});

test('CLI: create-only, owner-only permissions; no birth time on either side means no file', async () => {
  const { mkdtempSync, writeFileSync, statSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const { spawnSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const dir = mkdtempSync(join(tmpdir(), 'milan-'));
  const a = join(dir, 'a.json'), b = join(dir, 'b.json'), nt = join(dir, 'nt.json'), out = join(dir, 'milan.json');
  writeFileSync(a, JSON.stringify(raw), { mode: 0o600 });
  writeFileSync(b, JSON.stringify(raw), { mode: 0o600 });
  writeFileSync(nt, JSON.stringify({ schema: 'xuanji.vedic/0.1', status: 'time_unknown' }), { mode: 0o600 });
  const run = (...args) => spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/vedic_milan.mjs', import.meta.url)), ...args], { encoding: 'utf8' });
  const r = run('--a', a, '--b', b, '--sex-a', 'female', '--sex-b', 'male', '--out', out);
  assert.equal(r.stdout.trim(), 'MILAN_SAVED');
  assert.equal(statSync(out).mode & 0o777, 0o600);
  assert.equal(run('--a', a, '--b', b, '--out', out).stderr.trim(), 'OUTPUT_EXISTS');
  const out2 = join(dir, 'm2.json');
  assert.equal(run('--a', a, '--b', nt, '--out', out2).stderr.trim(), 'VEDIC_TIME_UNKNOWN');
  assert.equal(existsSync(out2), false);
  assert.equal(run('--a', a, '--b', b, '--sex-a', 'girl', '--out', out2).stderr.trim(), 'MILAN_CONFIG_INVALID');
});

test('relationship scoring: friend uses five factors rescaled to 100, family adds Bhakoot; same-chart karma and animal fields', async () => {
  const { relScore, karmaHits, animalOf } = await import('../scripts/vedic_milan.mjs');
  const m = milanOf(raw.chart || raw, raw.chart || raw, 'female', 'female');
  const fr = relScore(m, 'friend'), fa = relScore(m, 'family');
  assert.deepEqual(fr.keys, ['varna', 'vashya', 'tara', 'maitri', 'gana']);
  assert.equal(fr.max, 17); assert.equal(fa.max, 23);
  assert.ok(fr.pct >= 0 && fr.pct <= 100);
  const c = raw.chart || raw, H = karmaHits(c, c);
  assert.ok(H.some((h) => h.type === 'same_ak'));
  for (const h of H) if (h.type === 'ketu' || h.type === 'rahu') assert.ok(h.orb <= 8 && SEVEN_OK.includes(h.planet));
  const an = animalOf(c);
  assert.ok(an.en && an.nakshatra && !('sex' in an));
});
const SEVEN_OK = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
