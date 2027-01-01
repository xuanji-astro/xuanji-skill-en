// Life K-Line: packs the API response (kline.json: annual bars + intraday/fine bars) into compact arrays for the page and builds a self-contained offline HTML file.
// The UI mirrors charting software: Decade, Year, Month, Week, Day, 2h (double-hour), 15m, 5m, 1m, with second-level bars computed live in the browser.
// TradingView Lightweight Charts 4.2.3 is inlined (Apache-2.0, credited in the footer). No birth date/time/location is embedded—only chart panels and computed scores.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { enTerms } from './en/kline_terms.mjs';

const TPL = join(dirname(fileURLToPath(import.meta.url)), '..', 'template', 'kline');
export const tplPath = (f) => join(TPL, f);
let ASSETS = null;
export function assets() {
  if (ASSETS) return ASSETS;
  const r = (f) => readFileSync(join(TPL, f), 'utf8');
  ASSETS = {
    page: r('page.html'),
    app: r('page.js') + '\n' + r('report.js') + '\n' + r('compare.js') + '\n' + r('me.js') + '\n' + r('toolbox.js') + '\n' + r('sec.js') + '\n' + r('qrcode.min.js') + '\n' + r('pair.js'),
    lib: r('lightweight-charts.js'),
    lex: JSON.parse(r('lexicon.json')),
    lexs: JSON.parse(r('lexicon_short.json')),
    luck: JSON.parse(r('luck.json')),
  };
  if (/<\/script/i.test(ASSETS.lib) || /<\/script/i.test(ASSETS.app)) throw Error('TEMPLATE_INVALID');
  return ASSETS;
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Validate the API payload before packing.
export function checkKline(J) {
  if (!isObj(J) || J.schema !== 'xuanji.kline/0.2') return 'KLINE_INVALID';
  if (J.status === 'time_unknown') return 'KLINE_TIME_UNKNOWN';
  const K = J.kline, F = J.fine;
  if (J.status !== 'ok' || !isObj(K) || !isObj(F) || !Array.isArray(K.rows) || K.rows.length < 20 || !isObj(F.bars) || !isObj(F.natal) || typeof F.tz !== 'string' || !Number.isInteger(F.today)) return 'KLINE_INVALID';
  for (const k of ['M', 'W', 'D', 'H', 'Q', 'F']) if (!Array.isArray(F.bars[k]) || !F.bars[k].length) return 'KLINE_INVALID';
  if (!Array.isArray(F.jie)) return 'KLINE_INVALID';
  return null;
}

// Pack second-level data into base64 typed arrays (reducing lifetime data from >10 MB to a few MB); decoded by decSec() in the page.
const b64 = (ta) => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString('base64');
export function encSec(S) {
  if (!S || S.enc) return S || null;
  const o = { ...S, enc: 1 };
  for (const k of ['gast', 'ayan', 'sr', 'ss']) o[k] = b64(Float64Array.from(S[k]));
  o.dr = b64(Uint8Array.from(S.dr));
  if (Array.isArray(S.moon)) o.moon = b64(Float32Array.from(S.moon));
  o.sh = {};
  for (const k of Object.keys(S.sh || {})) {
    const a = new Int16Array(S.sh[k].length);
    S.sh[k].forEach((v, i) => { a[i] = v == null || !Number.isFinite(v) ? -32768 : Math.round(v * 100); });
    o.sh[k] = b64(a);
  }
  return o;
}

// cfg: { title, symbol, subtitle, foot, lockFine, lockSec, edge, luck, txt }
//   lockFine: locks 15m, 5m, 1m when birth time is not rectified to the minute; lockSec locks second-level bars (defaults to lockFine).
//   edge / luck: the Money Luck block (kline_build.mjs turns it on; lines live in template/kline/luck.json); txt: AI-authored bar readings keyed by bar ID.
// packCore is serialized directly into the page (Function.toString) for the "send it back" flow:
// it must remain completely self-contained and reference no outer bindings; second-level data must already be encoded (enc: 1).
export function packCore(J, cfg = {}) {
  const SYS = ['八字', '西洋', '印占', '紫微'];
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const gzOf = (y) => GAN[((y - 4) % 10 + 10) % 10] + ZHI[((y - 4) % 12 + 12) % 12];
  const chong = (a, b) => (ZHI.indexOf(a) - ZHI.indexOf(b) + 12) % 12 === 6;
  const b36 = (n) => n.toString(36);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const K = J.kline, F = J.fine;
  const birthY = K.birth_year;
  const yb = K.basics && K.basics.八字 && K.basics.八字.pillars[0] ? K.basics.八字.pillars[0][1] : gzOf(birthY)[1];

  // Annual bars
  const Y = K.rows.map((r) => {
    const sc = SYS.map((k) => r.scores[k]).filter((x) => x != null), m = sc.reduce((a, b) => a + b, 0) / sc.length;
    const g = gzOf(r.year), br = g[1], w = r.why || {};
    return {
      y: r.year, a: r.age, o: r.open, h: r.high, l: r.low, c: r.close, hb: r.high_by, lb: r.low_by, s: r.scores, res: r.resonance, v: r.activity || 0, why: w,
      per: { 八字: w.八字 && w.八字.luck ? w.八字.luck.gan_zhi : '', 紫微: w.紫微 ? w.紫微.decadal : '', 印占: w.印占 ? w.印占.maha : '', 西洋: w.西洋 ? w.西洋.firdaria.major : '' },
      nd: { bm: br === yb && r.year - birthY >= 12, ct: chong(br, yb), sr: !!(w.西洋 && (w.西洋.transits || []).some((t) => t.mover === '土星' && t.aspect === '回归')), ss: !!(w.印占 && w.印占.sade_sati) },
      _m: m,
    };
  });
  Y.forEach((r, i) => { r.nd.ss0 = r.nd.ss && !(i > 0 && Y[i - 1].nd.ss); delete r._m; });

  // Concurrent cycle transitions: 3+ systems shifting long cycles within +/-1 year
  const chg = {};
  SYS.forEach((k) => { chg[k] = new Set(); Y.forEach((r, i) => { if (i > 0 && r.per[k] && r.per[k] !== Y[i - 1].per[k]) chg[k].add(r.y); }); });
  const near = (k, y) => [y - 1, y, y + 1].some((z) => chg[k].has(z)), exact = (y) => SYS.filter((k) => chg[k].has(y)).length;
  const cand = Y.map((r) => ({ y: r.y, who: SYS.filter((k) => near(k, r.y)) })).filter((c) => c.who.length >= 3);
  const SW = [];
  for (const c of cand) {
    const nb = cand.filter((d) => Math.abs(d.y - c.y) <= 2).sort((a, b) => b.who.length - a.who.length || exact(b.y) - exact(a.y) || a.y - b.y);
    if (nb[0].y === c.y && !SW.some((s) => Math.abs(s.y - c.y) <= 2)) SW.push(c);
  }

  // Fine bars: pack timestamps as local wall-clock seconds encoded as UTC seconds so the chart displays local time directly
  const fmtTZ = new Intl.DateTimeFormat('en-US', { timeZone: F.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const offCache = new Map();
  const offMin = (ms) => {
    const key = Math.floor(ms / 36e5);
    if (offCache.has(key)) return offCache.get(key);
    const p = Object.fromEntries(fmtTZ.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    const o = (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 6e4) * 6e4) / 6e4;
    offCache.set(key, o);
    return o;
  };
  const loc = (ms) => Math.round((ms + offMin(ms) * 6e4) / 1000);
  const mono = (arr) => { let last = -Infinity; return arr.filter((x) => { if (x[0] <= last) return false; last = x[0]; return true; }); };
  const sc4 = (s) => SYS.map((k) => (s[k] == null ? null : s[k]));
  const pairs = (arr) => arr.map((x) => x.map(b36).join('')).join('');
  const M = F.bars.M.map((b) => [
    b.dn, b.o, b.h, b.l, b.c, ...sc4(b.s), b.v, b.best, b.worst,
    [b36(b.info.mg).padStart(2, '0'), b36(b.info.zm), b36(b.info.zms), b36(b.info.zys), b36(b.info.pf[0]), b36(['土星', '木星', '火星', '太阳', '金星', '水星', '月亮'].indexOf(b.info.pf[1])), b36(b.info.pf[2]), ...b.info.vl.slice(0, 3).map(b36), b36(b.info.sunH), b36(b.info.marsH)].join(''),
    Math.round(loc(b.info.jie) / 60),
  ]);
  const W = F.bars.W.map((b) => [b.dn, b.o, b.h, b.l, b.c, ...sc4(b.s), b.v, b.best, b.worst]);
  const Dd = F.bars.D.map((b) => {
    const i = b.info;
    return [b.dn, b.o, b.h, b.l, b.c, ...sc4(b.s), b.v, b.hk, b.lk,
      [b36(i.z), b36(i.zld), b36(i.mh), ...i.vl.map(b36), b36(i.tara), b36(i.chH), b36(i.sunH), b36(i.marsH), String(i.rx), String(i.bd)].join('') + '|' + pairs(i.hits) + '|' + pairs(i.fa)];
  });
  const H = mono(F.bars.H.map((b) => {
    const i = b.info;
    return [loc(b.t), b.o, b.h, b.l, b.c, ...sc4(b.s), b.v, b.dn, b.k, [b36(i.z), b36(i.ph), ...i.vl.map(b36), b36(i.lg)].join('') + '|' + pairs(i.mx) + '|' + pairs(i.ha)];
  }));
  const hIdx = F.bars.H.map((h) => h.t);
  const dnAt = (t) => {
    let lo = 0, hi = hIdx.length - 1, a = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (hIdx[m] <= t) { a = m; lo = m + 1; } else hi = m - 1; }
    return a >= 0 ? F.bars.H[a].dn : null;
  };
  const QF = (arr) => arr.map((b) => {
    const i = b.info;
    return [loc(b.t), b.o, b.h, b.l, b.c, ...sc4(b.s), b.v, dnAt(b.t + 60e3), [b36(i.k), b36(i.ph), b36(i.lg), b36(i.nv), b36(i.as), b36(i.sl ?? 9), b36(i.ss ?? 9)].join('') + '|' + pairs(i.ha)];
  });
  const Q = mono(QF(F.bars.Q)), Fv = mono(QF(F.bars.F)), Nv = mono(QF(F.bars.N || []));

  // Fundamentals (the birth chart)
  const SYS_LABEL = { 八字: 'BaZi', 西洋: 'Western', 印占: 'Vedic', 紫微: 'Zi Wei' };
  const bx = K.basics || {};
  // 接口给的盘面值是中文（干支、星座、星名、格局）：显示前换成英文。这段会被原样放进页面（「送回」那一路），页面里有同名的 enTerms
  const T = typeof enTerms === 'function' ? enTerms : (x) => x;
  const sectEn = (x) => (x === '昼' ? 'Day chart' : x === '夜' ? 'Night chart' : x ? T(x) + ' chart' : '');
  const fundRows = [
    bx.八字 && ['八字', `Four Pillars ${bx.八字.pillars.map((x) => T(x)).join(', ')}`, `Day Master ${T(bx.八字.day_master.gan + bx.八字.day_master.element)} (${T(bx.八字.day_master.yin_yang)})`, bx.八字.strength, bx.八字.pattern, bx.八字.favorable.length ? `Favorable elements ${bx.八字.favorable.map((x) => T(x)).join(', ')}` : '', bx.八字.unfavorable.length ? `Unfavorable elements ${bx.八字.unfavorable.map((x) => T(x)).join(', ')}` : ''],
    bx.西洋 && ['西洋', `Sun ${bx.西洋.sun}`, `Moon ${bx.西洋.moon}`, `Ascendant ${bx.西洋.asc}`, `Midheaven ${bx.西洋.mc}`, sectEn(bx.西洋.sect)],
    bx.印占 && ['印占', `Ascendant ${bx.印占.asc}`, `Moon ${bx.印占.moon}`, `Nakshatra ${bx.印占.nakshatra}`, bx.印占.yogakaraka ? `Yogakaraka ${bx.印占.yogakaraka}` : ''],
    bx.紫微 && ['紫微', `Life Palace ${bx.紫微.ming_branch}${bx.紫微.ming_stars.length ? ' (' + bx.紫微.ming_stars.map((x) => T(x)).join(', ') + ')' : ' (empty palace)'}`, `Body Palace ${bx.紫微.shen_branch}`, bx.紫微.five_elements, `Life Ruler ${bx.紫微.soul}`, `Body Ruler ${bx.紫微.body}`],
  ].filter(Boolean);
  const COL = { 八字: '#f0b43a', 西洋: '#2962ff', 印占: '#00bcd4', 紫微: '#b388ff' };
  const fundHtml = fundRows.map(([k, ...v]) => `<div class="fd"><b style="color:${COL[k]}">${SYS_LABEL[k]}</b>${v.filter(Boolean).map((x) => `<span>${esc(T(x))}</span>`).join('')}</div>`).join('');

  // KP timeline (when provided by the API): convert UTC timestamps to local wall-clock seconds like the bars
  let KP = null;
  const kpSrc = cfg.kp || J.kp;
  if (isObj(kpSrc) && Array.isArray(kpSrc.三级运)) {
    KP = JSON.parse(JSON.stringify(kpSrc));
    KP.三级运 = KP.三级运.map(([s, e, ...r]) => [loc(s * 1000), loc(e * 1000), ...r]);
    KP.钟点 = '当地';
  }

  const txt = {};
  for (const [k, v] of Object.entries(cfg.txt || {})) { if (!isObj(v)) continue; const { _还撞着, ...e } = v; txt[k] = e; }
  const lockFine = !!cfg.lockFine;
  const DATA = {
    Y, M, W, D: Dd, H, Q, F: Fv, N: Nv, SEC: F.sec || null, lockSec: cfg.lockSec ?? lockFine,
    sw: SW.map((s) => ({ y: s.y, n: s.who.length, who: s.who })),
    cycles: K.cycles || [], natal: F.natal, tz: F.tz, today: F.today,
    jie: F.jie.map((t) => Math.round(t / 6e4)),
    symbol: cfg.symbol || 'My Life',
    lockFine,
    edge: !!(cfg.edge && cfg.luck),
    LUCK: cfg.edge && cfg.luck ? Object.fromEntries(Object.entries(cfg.luck).filter(([k]) => !k.startsWith('_') && !k.endsWith('_旧'))) : null,
    KP, CMP: [],
    TXT: txt,
    LOG: cfg.log || null, ...(cfg.logY ? { LOGY: cfg.logY } : {}),
    ST: (bx.八字 && bx.八字.strength) || null, FAV: (bx.八字 && bx.八字.favorable) || [], UNF: (bx.八字 && bx.八字.unfavorable) || [],
    FUND: fundHtml,
  };
  return { DATA, fundHtml, counts: { 年: Y.length, 月: M.length, 周: W.length, 日: Dd.length, 时辰: H.length, 刻: Q.length, 五分: Fv.length, 一分: Nv.length } };
}

export function packKline(J, cfg = {}) {
  const A = assets();
  const J2 = { ...J, fine: { ...J.fine, sec: encSec(J.fine.sec) } };
  const { DATA, fundHtml, counts } = packCore(J2, cfg);
  DATA.LEX = A.lex;
  DATA.LEXS = A.lexs;
  // Escape '<' so embedded JSON cannot prematurely close the <script> tag.
  const data = JSON.stringify(DATA).replace(/</g, '\\u003c');
  const defaultFoot = 'Charting: TradingView Lightweight Charts 4.2.3 (Apache-2.0) · For reflection only; not a prediction, and not medical, legal, investment, or hiring advice.';
  const html = A.page
    .replace('%%TITLE%%', () => esc(cfg.title || 'Life K-Line'))
    .replace('%%SYMBOL%%', () => esc(cfg.symbol || 'My Life'))
    .replace('%%SUB%%', () => esc(cfg.subtitle || 'Four systems, cross-checked'))
    .replace('%%FOOT%%', () => esc(cfg.foot || defaultFoot))
    .replace('%%FUND%%', () => fundHtml)
    .replace('%%LIB%%', () => A.lib)
    .replace('%%DATA%%', () => data)
    .replace('%%APP%%', () => A.app);
  return { html, DATA, counts };
}
