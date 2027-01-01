// Life K-Line English edition checks: no leftover Chinese in UI/lexicons/briefs and English reading rules
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packKline } from '../scripts/kline_pack.mjs';
import { pickBars } from '../scripts/kline_vm.mjs';
import { checkEntry } from '../scripts/kline_rules.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TPL = join(HERE, '..', 'template', 'kline');
const CJK = /[\u4e00-\u9fff]/;
const SEAL = new Set(['玄', '玑', '执', '天']);

function collectCjkStrings(val, path = '', hits = []) {
  if (typeof val === 'string') {
    if (CJK.test(val)) hits.push({ path, val });
  } else if (Array.isArray(val)) {
    val.forEach((v, i) => collectCjkStrings(v, `${path}[${i}]`, hits));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      collectCjkStrings(v, path ? `${path}.${k}` : k, hits);
    }
  }
  return hits;
}

test('page.html without <style> and <script> contains no Chinese characters except the Xuanji brand seal', () => {
  const raw = readFileSync(join(TPL, 'page.html'), 'utf8');
  const stripped = raw
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\sdata-[\w-]+=("[^"]*"|'[^']*')/g, '')   // data-* values are comparison keys, not visible text
    .replaceAll('复制给你的 AI', '');   // the website's button is in Chinese, so the page shows its exact label
  const found = stripped.match(/[\u4e00-\u9fff]/g) || [];
  const unexpected = found.filter((ch) => !SEAL.has(ch));
  assert.deepEqual(unexpected, [], `unexpected Chinese characters in page.html: ${unexpected.join('')}`);
});

test('lexicon.json and lexicon_short.json contain no Chinese characters in any string value', () => {
  for (const file of ['lexicon.json', 'lexicon_short.json']) {
    const obj = JSON.parse(readFileSync(join(TPL, file), 'utf8'));
    const hits = collectCjkStrings(obj);
    assert.deepEqual(hits, [], `${file} has Chinese string values: ${JSON.stringify(hits.slice(0, 5))}`);
  }
});

test('English rules reject forbidden phrasing and accept a clean reading', () => {
  const bar = { status: 'Ahead', factors: { Vedic: [] } };
  const makeEntry = (takeaway) => ({
    mainLine: 'Steady pace with room to move key projects forward',
    events: [
      {
        tag: 'Work',
        takeaway,
        goodFor: 'Finishing one major task at a time',
        watchFor: 'Taking on extra side commitments too quickly',
        checkAgainst: '',
        evidence: { BaZi: 'Annual stem supports output', ZiWei: '', Western: '', Vedic: '' },
      },
      {
        tag: 'Income',
        takeaway: 'Inflows and routine expenses stay roughly balanced',
        goodFor: 'Reviewing recurring monthly costs',
        watchFor: 'Impulse purchases late in the day',
        checkAgainst: '',
        evidence: { BaZi: 'Wealth element appears in branch', ZiWei: '', Western: '', Vedic: '' },
      },
      {
        tag: 'Friends',
        takeaway: 'More catch-ups with people you already trust',
        goodFor: 'Sharing clear expectations early',
        watchFor: 'Overbooking back-to-back evenings',
        checkAgainst: '',
        evidence: { BaZi: '', ZiWei: 'Annual Life Palace visits Friends Palace', Western: '', Vedic: '' },
      },
    ],
    systems: {
      BaZi: { plain: 'Steady effort brings visible progress at work', terms: 'Annual stem reveals output star' },
      ZiWei: { plain: 'Social contacts stay active without major friction', terms: 'Annual Life Palace in Friends Palace' },
      Western: { plain: 'Attention stays on practical routines and pacing', terms: 'Transit Jupiter trine natal Sun' },
      Vedic: { plain: 'Spending stays manageable with light planning', terms: 'Sub-period lord placed in 11th house' },
    },
  });

  assert.deepEqual(checkEntry('Y', makeEntry('Work stays steady and schedules leave breathing room'), bar), []);

  const rejected = [
    'a lucky month for starting new work',
    'you will definitely get the job',
    'Good timing to buy the dip',
    'Discuss long-term plans with your husband',
    'Spend the weekend focusing on your kids',
  ];
  for (const phrase of rejected) {
    const hits = checkEntry('Y', makeEntry(phrase), bar);
    assert.ok(hits.length > 0, `expected English rules to reject: "${phrase}"`);
  }

  assert.deepEqual(
    checkEntry('Y', makeEntry('If you have children, keep weekends unhurried together'), bar),
    [],
  );
});

test('pickBars factor and label texts on kline_fict fixture contain no Chinese characters', () => {
  const J0 = JSON.parse(readFileSync(join(HERE, 'fixtures/kline_fict.json'), 'utf8'));
  const NOW = Date.UTC(2026, 11, 3, 4, 0, 0) / 1000;
  const { DATA } = packKline(J0, {});
  const { out } = pickBars(DATA, { now: NOW });
  const hits = collectCjkStrings(out, 'out');
  assert.deepEqual(hits, [], `pickBars output contains Chinese text: ${JSON.stringify(hits.slice(0, 5))}`);
});

test('the English page separates the plain sentence from its chart basis', () => {
  const page = readFileSync(new URL('../template/kline/page.js', import.meta.url), 'utf8');
  const body = page.match(/sp=(t=>\{const m=\/：\|: \/[\s\S]*?:\["",t\]\})/);
  assert.ok(body, 'the split helper accepts the English colon');
  const split = new Function(`return ${body[1]}`)();
  assert.deepEqual(split('this month Geng Zi, Heavenly Stem Direct wealth: Focus stays on work.'), ['This month Geng Zi, Heavenly Stem Direct wealth', 'Focus stays on work.']);
  assert.deepEqual(split('No basis given'), ['', 'No basis given']);
  assert.ok(!page.includes('TN+"day:"'));
});
