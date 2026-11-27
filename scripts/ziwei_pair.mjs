#!/usr/bin/env node
// 紫微双盘合盘算法：各自已有 ziwei.json → 本地派生命宫/夫妻/福德、空宫借星、生年四化互落。
// 不算关系分数，不生成结局，不补飞化链；输出证据供报告层与页面层共用。
import { existsSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readPrivateJSON, writePrivateText } from './private_files.mjs';
import { safeData } from './client.mjs';
import { checkZiwei } from './build_ziwei.mjs';

const HUA = ['禄', '权', '科', '忌'];
const Z = '子丑寅卯辰巳午未申酉戌亥';
const FOCUS = ['命宫', '夫妻', '福德'];
const arr = (v) => Array.isArray(v) ? v : [];
const stars = (p) => [...arr(p?.major), ...arr(p?.minor), ...arr(p?.adjective)];
const palace = (c, name) => c.palaces.find((p) => p.name === name || p.name === name + '宫');
const pickStar = (s) => ({ name: s.name, brightness: s.brightness || '', mutagen: s.mutagen || null });

export function ziweiStarHome(c, star) {
  const hits = c.palaces.filter((p) => stars(p).some((s) => s.name === star));
  if (hits.length !== 1) throw Error('ZIWEI_PAIR_STAR_INVALID');
  return hits[0];
}

export function ziweiSanfang(c, name) {
  const p = palace(c, name);
  if (!p || !Z.includes(p.branch)) throw Error('ZIWEI_PAIR_INVALID');
  const i = Z.indexOf(p.branch);
  return [0, 4, 8, 6].map((offset, index) => {
    const q = c.palaces.find((x) => x.branch === Z[(i + offset) % 12]);
    if (!q) throw Error('ZIWEI_PAIR_INVALID');
    return { role: ['本宫', '三合', '三合', '对宫'][index], palace: q.name, branch: q.branch, major: arr(q.major).map(pickStar) };
  });
}

export function ziweiEffectiveMajor(c, name) {
  const p = palace(c, name);
  if (!p) throw Error('ZIWEI_PAIR_INVALID');
  if (arr(p.major).length) return { palace: p.name, borrowed: false, native: true, source_palace: null, stars: p.major.map(pickStar) };
  const sf = ziweiSanfang(c, p.name), opposite = sf.find((x) => x.role === '对宫');
  if (!opposite?.major.length) return { palace: p.name, borrowed: false, native: false, source_palace: opposite?.palace || null, stars: [] };
  return { palace: p.name, borrowed: true, native: false, source_palace: opposite.palace, stars: opposite.major };
}

function validated(input) {
  const bad = checkZiwei(input);
  if (bad) throw Error(bad);
  const c = input.chart;
  const body = c.palaces.filter((p) => p.is_body);
  if (body.length !== 1 || body[0].branch !== c.shen || palace(c, '命宫')?.branch !== c.ming) throw Error('ZIWEI_PAIR_INVALID');
  if (!Array.isArray(c.sihua) || c.sihua.length !== 4 || HUA.some((h) => c.sihua.filter((x) => x.hua === h).length !== 1)) throw Error('ZIWEI_PAIR_SIHUA_INVALID');
  for (const h of c.sihua) {
    const p = ziweiStarHome(c, h.star), star = stars(p).find((s) => s.name === h.star);
    if (p.name !== h.palace || p.branch !== h.branch || star?.mutagen !== h.hua) throw Error('ZIWEI_PAIR_SIHUA_INVALID');
  }
  return c;
}

function subject(c) {
  const focus = {};
  for (const name of FOCUS) {
    const p = palace(c, name);
    focus[name] = {
      palace: p.name, stem: p.stem, branch: p.branch,
      major: arr(p.major).map(pickStar), minor: arr(p.minor).map(pickStar),
      effective: ziweiEffectiveMajor(c, name), sanfang: ziweiSanfang(c, name),
      birth_sihua: c.sihua.filter((h) => h.palace === p.name).map((h) => ({ ...h })),
    };
  }
  return {
    ming: c.ming, shen: c.shen, body_palace: c.palaces.find((p) => p.is_body).name,
    sihua: c.sihua.map((h) => ({ ...h })), focus,
  };
}

export function buildZiweiPair(inputA, inputB) {
  const a = validated(inputA), b = validated(inputB), charts = { a, b };
  const subjects = { a: subject(a), b: subject(b) }, overlays = [];
  for (const from of ['a', 'b']) {
    const to = from === 'a' ? 'b' : 'a';
    for (const h of charts[from].sihua) {
      const target = ziweiStarHome(charts[to], h.star), focus = FOCUS.includes(target.name);
      const targetBirth = charts[to].sihua.find((x) => x.star === h.star);
      overlays.push({
        from, to, star: h.star, hua: h.hua,
        source_palace: h.palace, source_branch: h.branch,
        target_palace: target.name, target_branch: target.branch,
        target_birth_hua: targetBirth?.hua || null,
        target_focus: focus, rule_id: `ZW.PAIR.OVERLAY.${focus ? target.name : 'OTHER'}`,
        evidence: [
          { path: `${from}.chart.sihua`, value: `${h.star}化${h.hua}`, palace: h.palace, branch: h.branch },
          { path: `${to}.chart.palaces`, value: h.star, palace: target.name, branch: target.branch },
        ],
      });
    }
  }
  const signals = overlays.filter((x) => x.target_focus).map((x) => ({
    rule_id: `ZW.PAIR.SIHUA.${x.hua}`,
    overlay: {
      from: x.from, to: x.to, star: x.star, hua: x.hua,
      source_palace: x.source_palace, source_branch: x.source_branch,
      target_palace: x.target_palace, target_branch: x.target_branch,
      target_birth_hua: x.target_birth_hua,
    },
    reading_layer: x.hua === '禄' ? '资源与顺意' : x.hua === '权' ? '承担与主导' : x.hua === '科' ? '表达与可见' : '在意与课题',
  }));
  for (const side of ['a', 'b']) for (const name of FOCUS) {
    const effective = subjects[side].focus[name].effective;
    if (effective.borrowed || (!effective.native && !effective.stars.length)) signals.push({
      rule_id: effective.borrowed ? 'ZW.PAIR.EMPTY_BORROW' : 'ZW.PAIR.EMPTY_UNAVAILABLE',
      overlay: null, subject: side, palace: name, source_palace: effective.source_palace, stars: effective.stars,
    });
  }
  const shared = [];
  for (const fa of FOCUS) for (const fb of FOCUS) {
    const sa = subjects.a.focus[fa].effective.stars, sb = subjects.b.focus[fb].effective.stars;
    for (const star of sa.map((s) => s.name).filter((n) => sb.some((s) => s.name === n))) shared.push({
      rule_id: 'ZW.PAIR.SHARED_STAR', star, a_palace: fa, b_palace: fb,
      a_borrowed: subjects.a.focus[fa].effective.borrowed, b_borrowed: subjects.b.focus[fb].effective.borrowed,
    });
  }
  return {
    schema: 'xuanji.ziwei_pair/0.1', version: { rules: '0.1', a: inputA.version || null, b: inputB.version || null },
    method: '三合派双盘对照；生年四化星回查对方实际落宫；空宫保留借星来源',
    subjects, overlays, signals, shared_stars: shared,
    limits: ['不计算关系分数', '不把互落直接写成对方心理或关系结局', '不补当前数据没有的飞化链与任意运限年份'],
  };
}

const FLAGS = ['--a', '--b', '--out'];
export async function main(args) {
  const f = {};
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i], v = args[i + 1];
    if (!FLAGS.includes(k) || !v || v.startsWith('--') || f[k]) throw Error('REPORT_CONFIG_INVALID');
    f[k] = v;
  }
  if (!f['--a'] || !f['--b'] || !f['--out'] || !/\.json$/i.test(f['--out'])) throw Error('REPORT_CONFIG_INVALID');
  if (existsSync(f['--out'])) throw Error('OUTPUT_EXISTS');
  const a = await readPrivateJSON(f['--a'], 262144), b = await readPrivateJSON(f['--b'], 262144);
  try { safeData(a); safeData(b); } catch { throw Error('REPORT_INVALID'); }
  const result = buildZiweiPair(a, b);
  await writePrivateText(f['--out'], JSON.stringify(result, null, 2) + '\n');
  console.log('ZIWEI_PAIR_SAVED');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main(process.argv.slice(2)).catch((e) => {
  const allowed = ['REPORT_CONFIG_INVALID', 'REPORT_INVALID', 'OUTPUT_EXISTS', 'PRIVATE_FILE_INVALID', 'PRIVATE_CREATE_FAILED', 'ZIWEI_INVALID', 'ZIWEI_TIME_UNKNOWN', 'ZIWEI_PAIR_INVALID', 'ZIWEI_PAIR_STAR_INVALID', 'ZIWEI_PAIR_SIHUA_INVALID'];
  console.error(allowed.includes(e.message) ? e.message : 'REPORT_FAILED');
  process.exitCode = 1;
});
