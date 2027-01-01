// Life K-Line: runs the English page scripts inside Node's vm (with no-op DOM and chart stubs)
// to extract each bar's factors and labels using the exact same calculation logic as the UI.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0
import vm from 'node:vm';
import { assets } from './kline_pack.mjs';
import { enTerms } from './en/kline_terms.mjs';

// Catch-all stub object so chart rendering and DOM event bindings run without side effects.
function shell() {
  const store = Object.create(null);
  const fn = function () { return p; };
  const p = new Proxy(fn, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return (hint) => (hint === 'number' ? 0 : '');
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then' || k === 'toJSON') return undefined;
      if (k === 'length') return 0;
      if (k in store) return store[k];
      if (k === 'style' || k === 'dataset') return (store[k] = {});
      if (k === 'classList') return (store[k] = { add() {}, remove() {}, toggle() {}, contains: () => false });
      if (k === 'querySelectorAll' || k === 'getElementsByTagName' || k === 'getElementsByClassName') return () => [];
      return p;
    },
    set(t, k, v) { store[k] = v; return true; },
    apply() { return p; },
    construct() { return p; },
  });
  return p;
}

// now: UTC seconds. Defaults to the system clock; pinned in tests.
export function pageContext(DATA, { now } = {}) {
  const els = new Map();
  const document = shell();
  const docStore = {
    getElementById: (id) => { if (!els.has(id)) els.set(id, shell()); return els.get(id); },
    querySelector: () => shell(),
    querySelectorAll: () => [],
    createElement: () => shell(),
    addEventListener() {},
    body: shell(),
    documentElement: Object.assign(shell(), { lang: 'en' }),
  };
  const doc = new Proxy(document, { get: (t, k) => (k in docStore ? docStore[k] : t[k]) });
  const RealDate = Date;
  const FixedDate = now == null ? Date : class extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(now * 1000); }
    static now() { return now * 1000; }
  };
  const noop = () => 0;
  const ctx = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    Date: FixedDate, Intl, Math, JSON, Map, Set, WeakMap, Array, Object, String, Number, Boolean, RegExp, Error, Symbol, Promise, Proxy, Reflect,
    parseInt, parseFloat, isNaN, isFinite, Infinity, NaN, encodeURIComponent, decodeURIComponent,
    document: doc,
    navigator: { userAgent: '', maxTouchPoints: 0, clipboard: shell() },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    requestAnimationFrame: noop, cancelAnimationFrame: noop,
    setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop,
    performance: { now: () => 0 }, devicePixelRatio: 2, innerWidth: 1280, innerHeight: 800,
    getComputedStyle: () => shell(), addEventListener() {}, removeEventListener() {},
    LightweightCharts: shell(), atob, btoa,
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext('const DATA=' + JSON.stringify(DATA) + ';', ctx, { timeout: 20000 });
  vm.runInContext(assets().app, ctx, { timeout: 60000, filename: 'kline-page.js' });
  return { run: (code) => vm.runInContext(code, ctx, { timeout: 60000 }) };
}

// Select the bars to annotate: each decade cycle (excluding childhood), previous 3 years to next 7 years,
// 6 months starting from the current month, and 7 days starting from today.
// Excludes exact birth date/time/location, Four Pillars, exact age (uses broad life stages), and zodiac degrees.
const PICK = String.raw`(()=>{
  const SYS_NAME={八字:'BaZi',西洋:'Western',印占:'Vedic',紫微:'Zi Wei'};
  const noAge=s=>String(s).replace(/ · (?:age \d+|\d+ (?:years old|yrs?|yo|岁))/i,'');
  const sc=b=>Object.fromEntries(SYS.filter(k=>b.s[k]!=null).map(k=>[SYS_NAME[k]||k,b.s[k]]));
  const by0=B.Y[0].y;
  const band=a=>a<12?'Childhood':a<15?'Middle school':a<18?'High school (around college entrance age)':a<22?'College years (likely studying or starting work)':a<23?'Around college graduation (grad school, studying abroad, or starting work)':a<26?'Early career or grad school':a<35?'Young adulthood (early career years)':a<45?'Prime adulthood':a<60?'Midlife':a<75?'Later midlife':'Senior years';
  const trv=b=>{const t=travelSig(b);return t.n?t.n+(t.n===1?' system (':' systems (')+t.sig.join(', ')+')':'None'};
  const st=b=>b.t>NOW?'Ahead':bEnd(b)>NOW?'Current':'Past';
  const resTxt=r=>r.res?(r.res.side==='顺'||r.res.side==='Tailwind'?'Tailwind resonance (':'Headwind resonance (')+r.res.by.join(', ')+')':null;
  const one=b=>{const bs=B[b.iv],p=bs[bs.indexOf(b)-1];return{key:keyOf(b),label:noAge(label(b)),status:st(b),composite:b.c,prev:p?p.c:null,scores:sc(b),agreement:b.ag,travel_signals:trv(b),factors:techOf(b)}};
  const brief=b=>({label:noAge(label(b)),status:st(b),composite:b.c,scores:sc(b),factors:techOf(b)});
  const pick=(arr,n)=>{const s=arr.slice().sort((a,b)=>b.c-a.c);return{stronger_candidates:s.slice(0,n).map(brief),challenging_candidates:s.slice(-n).reverse().map(brief)}};
  let jy=null;const mYear=new Map();B.M.forEach(m=>{if(m.info.mg%12===2)jy=ud(m.t).getUTCFullYear();mYear.set(m,jy)});
  // Parts of the current year and month that are already behind the reader, so advice never points back at them
  const mdOf=t=>[ud(t).getUTCMonth()+1,ud(t).getUTCDate()],goneM=ms=>ms.filter(m=>st(m)==='Past').map(m=>mdOf(m.t)[0]).filter(x=>x!==mdOf(NOW)[0]),goneD=ds=>ds.filter(d=>d.dn<Math.floor(NOW/DAY)).map(d=>mdOf(d.t).join('/'));
  const out={DY:[],Y:[],M:[],D:[]};
  const nowY=ud(NOW).getUTCFullYear();
  B.DY.slice(1).forEach(dy=>{
    const ys=B.Y.filter(r=>r.y>=dy.y&&r.y<=dy.e),w=(ys[0]||{}).why||{},s=nowY<dy.y?'Ahead':nowY>dy.e?'Past':'Current';
    out.DY.push({
      key:keyOf(dy),label:dy.y+'–'+dy.e+' decade cycle',status:s,
      ...(s==='Current'?{past_years_in_decade:ys.filter(r=>r.y<nowY).map(r=>r.y)}:{}),
      decade_avg:+DYAVG.get(dy).toFixed(1),...(DYRANK(dy)?{rank_lowest_to_highest:DYRANK(dy)}:{years_drawn:DYLEN(dy),years_drawn_note:'The chart simply stops here and life carries on; too few years to rank against the other decades'}),total_decades:DYFULL.length,
      note:'50 = Baseline (this person\'s overall lifetime average); a 10-year average below 50 marks a headwind decade, and a rising candle only means the end recovers relative to the start',
      life_stage:band((dy.y+dy.e)/2-by0),composite:dy.c,
      decade_factors:{
        BaZi:'Decade cycle '+dy.lk+': Heavenly Stem '+SS(N8.dm,dy.lk[0])+', Earthly Branch main qi '+SS(N8.dm,MAINQI[dy.lk[1]]),
        ZiWei:w.紫微?'Decade palace in natal '+w.紫微.decadal:'',
        Vedic:KP?kpADsIn(Date.UTC(dy.y,0,1)/1000,Date.UTC(dy.e+1,0,1)/1000).map(x=>x[2]).filter((x,i,a)=>a.indexOf(x)===i).map(n=>'KP dasha '+kpTxt(n)).join('; '):(w.印占?'Dasha lord '+w.印占.maha:''),
        Western:w.西洋?'Firdaria major lord '+w.西洋.firdaria.major:''
      },
      years:ys.map(r=>({year:r.y,stem_branch:gzY(r.y),life_stage:band(r.a),travel_signals:trv(r),composite:r.c,scores:sc(r),resonance:resTxt(r),factors:techOf(r)}))
    });
  });
  B.Y.filter(r=>r.a>=12&&r.y>=nowY-3&&r.y<=nowY+7).forEach(r=>{
    const ms=B.M.filter(m=>mYear.get(m)===r.y);
    out.Y.push({...one(r),life_stage:band(r.a),resonance:resTxt(r),...(st(r)==='Current'?{months_already_past:goneM(ms)}:{}),...(ms.length>=6?{months_in_year:pick(ms,3)}:{})});
  });
  const i0=B.M.findIndex((m,i)=>m.t<=NOW&&(!B.M[i+1]||B.M[i+1].t>NOW));
  if(i0>=0)B.M.slice(i0,i0+6).forEach(m=>{
    const nx=B.M[B.M.indexOf(m)+1],ds=B.D.filter(d=>d.dn>=m.dn&&(!nx||d.dn<nx.dn));
    out.M.push({...one(m),life_stage:band(ud(m.t).getUTCFullYear()-by0),...(st(m)==='Current'?{days_already_past:goneD(ds)}:{}),...(ds.length?{days_in_month:pick(ds,3)}:{})});
  });
  const d0=Math.floor(NOW/DAY),bandNow=band(nowY-by0);
  B.D.filter(d=>d.dn>=d0&&d.dn<d0+7).forEach(d=>out.D.push({...one(d),life_stage:bandNow}));
  return JSON.stringify({today:ymd(NOW),out});
})()`;

export function pickBars(DATA, opt) {
  const r = JSON.parse(pageContext(DATA, opt).run(PICK));
  return { today: r.today, out: enTerms(r.out) };
}
