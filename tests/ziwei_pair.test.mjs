// SPDX-License-Identifier: Apache-2.0
// 紫微双盘合盘：只用两张虚拟盘；方向、互落、三方四正、空宫借星、错星错宫与私有输出。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildZiweiPair, ziweiSanfang, ziweiEffectiveMajor } from '../scripts/ziwei_pair.mjs';
import { createPrivateJSON } from '../scripts/create_private_json.mjs';
import { assertPrivateFile } from '../scripts/private_files.mjs';

const F = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const A = () => F('ziwei_synthetic.json');
const B = () => F('ziwei_synthetic_b.json');

test('两张不同虚拟盘：八条互落方向、目标宫和证据都可回查', () => {
  const r = buildZiweiPair(A(), B());
  assert.equal(r.schema, 'xuanji.ziwei_pair/0.1');
  assert.equal(r.overlays.length, 8);
  const key = (x) => [x.from, x.star, x.hua, x.target_palace].join('.');
  assert.deepEqual(r.overlays.map(key), [
    'a.太阳.禄.田宅', 'a.武曲.权.福德', 'a.太阴.科.父母', 'a.天同.忌.父母',
    'b.太阴.禄.夫妻', 'b.天同.权.财帛', 'b.天机.科.命宫', 'b.巨门.忌.命宫',
  ]);
  assert.equal(r.signals.filter((x) => x.overlay).length, 4);
  const lu = r.signals.find((x) => x.rule_id === 'ZW.PAIR.SIHUA.禄');
  assert.equal(lu.overlay.source_palace, '父母');
  assert.equal(lu.overlay.target_birth_hua, '科');
  assert.equal(r.overlays.find((x) => x.from === 'a' && x.star === '太阴').target_birth_hua, '禄');
  assert.equal(r.overlays.find((x) => x.from === 'a' && x.star === '太阳').target_birth_hua, null);
  for (const x of r.overlays) {
    assert.equal(x.evidence.length, 2);
    assert.equal(x.target_focus, ['命宫', '夫妻', '福德'].includes(x.target_palace));
  }
  assert(!JSON.stringify(r).includes('1997-06-23'));
  assert(!JSON.stringify(r).includes('"date"'));
});

test('三方四正按宫支取；身宫与命宫分支不混用', () => {
  const c = A().chart;
  assert.deepEqual(ziweiSanfang(c, '官禄').map((x) => x.palace), ['官禄', '财帛', '命宫', '夫妻']);
  const r = buildZiweiPair(A(), B());
  assert.equal(r.subjects.a.body_palace, '财帛');
  assert.equal(r.subjects.b.body_palace, '福德');
});

test('焦点空宫借对宫，保留来源；借星不冒充本宫实星', () => {
  const b = B(), c = b.chart;
  const ming = c.palaces.find((p) => p.name === '命宫'), migration = c.palaces.find((p) => p.name === '迁移');
  migration.major.push(...ming.major); ming.major = [];
  const r = buildZiweiPair(A(), b), e = r.subjects.b.focus.命宫.effective;
  assert.equal(e.borrowed, true);
  assert.equal(e.native, false);
  assert.equal(e.source_palace, '迁移');
  assert.deepEqual(e.stars.map((s) => s.name), ['紫微', '七杀', '天府']);
  assert(r.signals.some((x) => x.rule_id === 'ZW.PAIR.EMPTY_BORROW' && x.subject === 'b' && x.palace === '命宫'));
  assert.deepEqual(ziweiEffectiveMajor(c, '命宫'), e);
});

test('本宫与对宫都空：保留对宫来源，明确不可借，不凭空造星', () => {
  const b = B(), moved = [];
  for (const name of ['命宫', '迁移']) {
    const p = b.chart.palaces.find((p) => p.name === name);
    moved.push(...p.major); p.major = [];
  }
  b.chart.palaces.find((p) => p.name === '官禄').major.push(...moved);
  const r = buildZiweiPair(A(), b), e = r.subjects.b.focus.命宫.effective;
  assert.deepEqual(e, { palace: '命宫', borrowed: false, native: false, source_palace: '迁移', stars: [] });
  assert(r.signals.some((x) => x.rule_id === 'ZW.PAIR.EMPTY_UNAVAILABLE' && x.subject === 'b' && x.palace === '命宫'));
});

test('交换双方后互落方向完整反转，来源宫和目标宫不跟着换错', () => {
  const ab = buildZiweiPair(A(), B()), ba = buildZiweiPair(B(), A());
  const key = (x) => [x.from, x.to, x.star, x.hua, x.source_palace, x.source_branch, x.target_palace, x.target_branch].join('.');
  const flipped = ab.overlays.map((x) => ({ ...x, from: x.to, to: x.from })).map(key).sort();
  assert.deepEqual(flipped, ba.overlays.map(key).sort());
});

test('同星参照保留双方焦点宫和借星标记', () => {
  const b = B(), ming = b.chart.palaces.find((p) => p.name === '命宫'), friends = b.chart.palaces.find((p) => p.name === '交友');
  const tianfu = ming.major.splice(0, 1), tianji = friends.major.splice(0, 1);
  ming.major.push(...tianji); friends.major.push(...tianfu);
  const h = b.chart.sihua.find((h) => h.star === '天机'); h.palace = '命宫'; h.branch = '亥';
  const r = buildZiweiPair(A(), b);
  assert(r.shared_stars.some((x) => x.rule_id === 'ZW.PAIR.SHARED_STAR' && x.star === '天机' && x.a_palace === '命宫' && x.b_palace === '命宫' && !x.a_borrowed && !x.b_borrowed));
});

test('错星错宫、四化标记矛盾、身宫不符、缺宫与没时辰都停止', () => {
  const wrong = B(); wrong.chart.sihua[0].palace = '命宫';
  assert.throws(() => buildZiweiPair(A(), wrong), /ZIWEI_PAIR_SIHUA_INVALID/);
  const mismatch = B(), h = mismatch.chart.sihua[0];
  const star = mismatch.chart.palaces.flatMap((p) => [...p.major, ...p.minor, ...p.adjective]).find((s) => s.name === h.star);
  star.mutagen = h.hua === '禄' ? '忌' : '禄';
  assert.throws(() => buildZiweiPair(A(), mismatch), /ZIWEI_PAIR_SIHUA_INVALID/);
  const body = B(); body.chart.shen = '子';
  assert.throws(() => buildZiweiPair(A(), body), /ZIWEI_PAIR_INVALID/);
  const missing = B(); missing.chart.palaces.pop();
  assert.throws(() => buildZiweiPair(A(), missing), /ZIWEI_INVALID/);
  assert.throws(() => buildZiweiPair(A(), { schema: 'xuanji.ziwei/0.1', status: 'time_unknown' }), /ZIWEI_TIME_UNKNOWN/);
});

test('命令行：只新建私有 JSON，不覆盖；坏参数不出文件', async () => {
  const root = await mkdtemp(join(tmpdir(), 'xj-zwpair-'));
  const a = join(root, 'a.json'), b = join(root, 'b.json'), out = join(root, 'pair.json');
  await createPrivateJSON(a, A()); await createPrivateJSON(b, B());
  const cli = fileURLToPath(new URL('../scripts/ziwei_pair.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [cli, '--a', a, '--b', b, '--out', out], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), 'ZIWEI_PAIR_SAVED');
  assert(existsSync(out)); await assertPrivateFile(out);
  if (process.platform !== 'win32') assert.equal(statSync(out).mode & 0o777, 0o600);
  const saved = JSON.parse(readFileSync(out, 'utf8'));
  assert.equal(saved.overlays.length, 8);
  assert.match(spawnSync(process.execPath, [cli, '--a', a, '--b', b, '--out', out], { encoding: 'utf8' }).stderr, /OUTPUT_EXISTS/);
  const badOut = join(root, 'bad.txt');
  assert.match(spawnSync(process.execPath, [cli, '--a', a, '--b', b, '--out', badOut], { encoding: 'utf8' }).stderr, /REPORT_CONFIG_INVALID/);
  assert(!existsSync(badOut));
});
