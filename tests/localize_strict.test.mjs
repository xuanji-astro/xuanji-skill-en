// 0.1.1-en.1: the English layer translates whole strings only. These guard against the old word-salad behaviour,
// where single glossary characters were glued together (“Yue De Gui person”, “5 week years old”) and the
// missing-translation gate never noticed.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {localizeText,untranslatedText,ZIWEI_TERMS} from '../scripts/en/localize.mjs';
import {validate} from '../scripts/client.mjs';
import {createPrivateJSON} from '../scripts/create_private_json.mjs';

test('an untranslated Chinese sentence stays Chinese so the gate reports it, never word salad', () => {
  for (const s of ['请以专业意见和你自己的判断为准', '家里人的事破财', '有没有哪一年', '甲是印比', '寅冲流年申']) {
    assert.deepEqual(untranslatedText(localizeText(s)), [s], s);
  }
});

test('chart parts, closed vocabulary and fixed sentence shapes still translate', () => {
  const cases = {
    '天王六合冥王': 'Uranus Sextile Pluto', '火星落天秤': 'Mars in Libra', '海王合本命太阳': 'Neptune Conjunct natal Sun', '戊申': 'Wu Shen',
    '月德贵人': 'Monthly Virtue Noble', '5 周岁起运 · 丙寅': 'Decade cycles begin at age 5 · Bing Yin', '力量第 3': 'Strength rank 3',
    '庚午日出生': 'Born on a Geng Wu day', '喜火水 忌金土': 'Favors Fire, Water · Avoids Metal, Earth', '柳宿第二分': 'Ashlesha pada 2',
    '太阳化禄': 'Tai Yang Hua Lu', '流年命宫在夫妻': 'Annual Life Palace in the Partnership Palace', '2027 年上半年': 'first half of 2027',
    '今天是农历丙午年九月十二': 'Today is lunar month 9, day 12 of the Bing Wu year',
  };
  for (const [zh, en] of Object.entries(cases)) assert.equal(localizeText(zh), en, zh);
  assert.equal(localizeText('乙庚合'), '乙庚合', 'BaZi combination is not a Western conjunction');
});

test('short AI translation keys replace only whole runs and cannot cut template sentences', () => {
  assert.equal(localizeText('周岁', {周岁: 'completed years'}), 'completed years');
  assert.equal(localizeText('先按扶抑派来说', {扶抑: 'XXX'}), 'For now, read by the Strength-balancing school');
  assert.match(localizeText('这一年寅冲到原局的申，把它点着了', {'这一年寅冲到原局的申，把它点着了': 'This year Yin clashes with the natal Shen and sets it off'}), /^This year Yin clashes/);
});

test('Zi Wei names stay pinyin only in Zi Wei output; BaZi uses the glossary names', () => {
  assert.equal(localizeText('七杀'), 'Challenge');
  assert.equal(localizeText('七杀', ZIWEI_TERMS), 'Qi Sha');
  assert.equal(localizeText('华盖'), 'Canopy (Hua Gai)');
  assert.equal(localizeText('华盖', ZIWEI_TERMS), 'Hua Gai');
});

test('builders print the exact missing strings so the AI knows what to translate', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'xj-en-miss-'));
  const src = JSON.parse(readFileSync(new URL('./fixtures/ziwei_synthetic.json', import.meta.url), 'utf8'));
  src.chart.palaces[0].adjective[0].name = '新增测试宫名';
  const input = join(dir, 'z.json'), tr = join(dir, 't.json');
  await createPrivateJSON(input, src); await createPrivateJSON(tr, {});
  const script = fileURLToPath(new URL('../scripts/en/build_ziwei.mjs', import.meta.url));
  const r = spawnSync(process.execPath, [script, '--ziwei', input, '--out', join(dir, 'o.html'), '--pack', join(dir, 'o.txt'), '--zip', join(dir, 'o.zip'), '--translations', tr], {encoding: 'utf8'});
  assert.equal(r.status, 1);
  const line = r.stderr.split('\n').find((l) => l.startsWith('TRANSLATION_MISSING_ITEMS '));
  assert(line, r.stderr);
  assert(JSON.parse(line.slice('TRANSLATION_MISSING_ITEMS '.length)).some((x) => x.includes('新增测试宫名')));
});

test('request examples in the English docs pass client validation (gender, canonical relation and theme values)', () => {
  const docs = ['../docs/api.md', '../reference/compatibility.md'].map((p) => readFileSync(new URL(p, import.meta.url), 'utf8'));
  const blocks = docs.flatMap((d) => [...d.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => m[1]));
  const birth = blocks.map((b) => JSON.parse(b.replace(/YYYY-MM-DD/g, '1990-01-01').replace(/HH:mm/g, '08:30')));
  assert.doesNotThrow(() => validate('profile', birth[0]));
  assert.doesNotThrow(() => validate('pair', birth[1]));
  for (const relation of ['恋人', '暧昧', '前任', '家人', '朋友', '同事', '合伙', '客户', '其他']) assert.doesNotThrow(() => validate('pair', {...birth[1], relation}));
  assert.throws(() => validate('pair', {...birth[1], relation: 'partners'}));
  assert.throws(() => validate('profile', {...birth[0], gender: undefined, sex: 'female'}));
  const sys = readFileSync(new URL('../reference/systems.md', import.meta.url), 'utf8');
  for (const theme of ['事业认可', '钱', '感情', '家庭', '工作', '迁移远方', '自我']) {
    assert(sys.includes('`' + theme + '`'), theme);
    assert.doesNotThrow(() => validate('xuanji', {...birth[0], kind: 'fenshu', theme}));
  }
});

test('an untranslatable sentence is reported whole with its original punctuation, never in loose pieces', () => {
  const s = '这一年寅冲到原局的申，把它点着了，所以偏紧。';
  assert.deepEqual(untranslatedText(localizeText(s)), [s]);
  assert.equal(localizeText('出生后 7 年 2 月 7 天 13 小时 52 分 起运（按实际节气时刻计算，三日折一年）'),
    'Decade cycles start 7 years, 2 months, 7 days, 13 hours and 52 minutes after birth (calculated from the exact solar-term moment; three days count as one year)');
  assert.equal(localizeText('八 字'), 'BaZi');
});

test('CSS passes through untouched: descendant selectors keep their space (the founder QR stays 180px)', async () => {
  const {buildEnglishReport} = await import('../scripts/en/build_report.mjs');
  const {personalReport} = await import('./english_fixtures.mjs');
  const prof = JSON.parse(readFileSync(new URL('./fixtures/profile_sample.json', import.meta.url), 'utf8'));
  const html = buildEnglishReport(prof, personalReport(prof));
  assert(html.includes('.connect .qr{'), 'descendant selector intact');
  assert(!html.includes('.connect.qr{'));
});

test('text clean-up never touches markup: url(#id) references and attributes survive', () => {
  const html = '<svg><defs><linearGradient id="g1"></linearGradient></defs><rect fill="url(#g1)"/></svg><p>Mars(R) 太阳</p>';
  const out = localizeText(html);
  assert(out.includes('fill="url(#g1)"'), out);
  assert(out.includes('Mars (R)'));
});
