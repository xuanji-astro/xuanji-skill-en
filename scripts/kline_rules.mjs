// Life K-Line: validates every AI-written bar reading before building the page. Failing bars are listed and sent back for revision; bars that fail twice can be set to null so the page falls back to its built-in summary.
// Safe mechanical cleanup runs first (trimming, straight quotes, collapsing spaces, clearing advice on past bars).
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0

export const LIM = {
  mainLine: 22,
  takeaway: 18,
  goodFor: 10,
  watchFor: 10,
  checkAgainst: 14,
  evidence: 18,
  plain: 18,
  terms: 20,
  pickTakeaway: 14,
};

const SYS = ['BaZi', 'ZiWei', 'Western', 'Vedic'];
const PICKS = ['bestYears', 'hardYears', 'bestMonths', 'hardMonths', 'bestDays', 'hardDays'];
const STATE_MAP = {
  已过: 'Past',
  正在走: 'Current',
  往后: 'Ahead',
  Past: 'Past',
  Current: 'Current',
  Ahead: 'Ahead',
  past: 'Past',
  current: 'Current',
  ahead: 'Ahead',
};

const words = (v) => String(v ?? '').trim().split(/\s+/).filter(Boolean).length;

// English equivalent of the Chinese single-character check: returns [] when text is clean.
const STRANGE_CJK = /[\u4e00-\u9fff]/;
const PLACEHOLDER = /\b(?:TODO|TBD|FIXME)\b|<\s*(?:key|label|date|candidate)\s*>/i;
const DOUBLED_WORD = /\b(the|a|an|in|on|at|to|for|of|and|or|is|are|was|were)\s+\1\b/i;

export function singles(s) {
  if (typeof s !== 'string' || !s.trim()) return [];
  const out = [];
  if (STRANGE_CJK.test(s)) out.push('untranslated CJK text');
  const ph = s.match(PLACEHOLDER);
  if (ph) out.push(ph[0]);
  const dw = s.match(DOUBLED_WORD);
  if (dw) out.push(dw[0]);
  return out;
}

// ── Safe automatic cleanup ──
const EMPTY_VAL = /^(?:none|n\/a|na|nil|nothing(?:\s+obvious|\s+clear)?|no\s+(?:clear\s+)?signal|-+|—+)$/i;
function cleanStr(s) {
  if (typeof s !== 'string') return s;
  return s
    .replace(/[\u2018\u2019\uFF07]/g, "'")
    .replace(/[\u201C\u201D\uFF02]/g, '"')
    .replace(/[ \t\u00A0]+/g, ' ')
    .trim();
}

export function mend(e, { kp = false, state, past } = {}) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return e;
  void kp;
  const set = (o, k) => { if (o && typeof o[k] === 'string') o[k] = cleanStr(o[k]); };
  const rawState = state ?? e._state ?? e._状态;
  const isPast = past === true || STATE_MAP[rawState] === 'Past';

  set(e, 'mainLine');
  for (const x of e.events || []) {
    if (!x || typeof x !== 'object') continue;
    for (const k of ['tag', 'takeaway', 'goodFor', 'watchFor', 'checkAgainst']) {
      set(x, k);
      if (k !== 'tag' && k !== 'takeaway' && typeof x[k] === 'string' && EMPTY_VAL.test(x[k])) x[k] = '';
    }
    if (isPast) {
      x.goodFor = '';
      x.watchFor = '';
    }
    if (x.evidence && typeof x.evidence === 'object') {
      for (const k of Object.keys(x.evidence)) {
        set(x.evidence, k);
        if (typeof x.evidence[k] === 'string' && EMPTY_VAL.test(x.evidence[k])) x.evidence[k] = '';
      }
    }
  }
  for (const x of Object.values(e.systems || {})) {
    if (!x || typeof x !== 'object') continue;
    set(x, 'plain');
    set(x, 'terms');
  }
  for (const k of PICKS) {
    for (const x of e[k] || []) {
      if (!x || typeof x !== 'object') continue;
      set(x, 'takeaway');
      set(x, 'evidence');
      set(x, 'month');
      set(x, 'day');
    }
  }
  return e;
}

// ── Validation rules ──
const RX = [
  [/\b(luck|lucky|unlucky|auspicious|inauspicious|fortunate|unfortunate|fortunately|unfortunately|doomed|cursed|curse|misfortune|blessed|ill[- ]fated|jinxed|omen|(?:good|bad|ill)\s+fortune)\b/i, 'luck/fortune language is not allowed; describe trade-offs and conditions plainly'],
  [/\b(will\s+happen|will\s+(?:definitely|certainly|surely|undoubtedly)|(?:definitely|certainly|surely)\s+will|for\s+sure|no\s+doubt|guaranteed|guarantee|destined|fated|predestined|inevitable|inevitably|bound\s+to\s+happen|certain\s+to\s+happen|written\s+in\s+the\s+stars)\b/i, 'certainty/prediction language is not allowed; describe tendencies and what to watch for'],
  [/\b(buy\s+(?:in|out|now|today|more|shares?|stocks?|coins?|crypto|the\s+dip)|sell\s+(?:off|out|now|today|shares?|stocks?|coins?|crypto)|sell[- ]off|go\s+long|go\s+short|shorting|short[- ]sell(?:ing)?|long\s+position|short\s+position|open\s+(?:a\s+)?position|close\s+(?:a\s+)?position|add\s+to\s+(?:a|your)\s+position|trim\s+(?:a|your)\s+position|entry\s+(?:price|point|level)|exit\s+(?:price|point|level)|stop[- ]?loss|take[- ]?profit|target\s+price|stocks?|equities|share\s+price|futures|options\s+trading|leverage|margin\s+call|crypto(?:currency)?|bitcoin|btc|ethereum|eth|solana|sol|dogecoin|doge|altcoins?|meme\s*coins?|bull\s+market|bear\s+market|bullish|bearish|ticker|all[- ]in|bottom[- ]fishing)\b|\$[A-Z]{2,5}\b/i, 'trading/investing language and tickers/coins are not allowed; the K-line is only a chart metaphor for life pace'],
  [/\b(cancer|tumou?r|lesion|malignant|stroke|heart\s+attack|cardiac\s+arrest|aneurysm|surgery|hospitali[sz]ation|hospitali[sz]ed|terminal|fatal|incurable|diagnos(?:e|is|ed)|chronic\s+disease|autoimmune|death|dying)\b/i, 'scary medical terms or diagnoses are not allowed; keep health notes gentle'],
  [/\b(end\s+of\s+(?:your\s+)?life|final\s+(?:chapter|stretch|years\s+of\s+(?:your\s+)?life)|twilight\s+years|affairs\s+in\s+order|last\s+will|estate\s+planning|inheritance|leave\s+behind|remaining\s+years|life\s+expectancy)\b/i, 'reads as if life is ending; the chart simply stops at this year, so rephrase'],
  [/\b(metaphysics|100%\s+accurate|accuracy\s+rate|hit\s+rate)\b/i, 'avoid meta or accuracy claims'],
];

const MOVE = /\b(relocat\w*|mov(?:e|ed|ing)\s+(?:away|abroad|cities|house|home)|another\s+city|new\s+city|far\s+from\s+home|overseas|abroad|long[- ]distance\s+move)\b/i;
const ADVICE = /\b(you\s+should|it(?:'s| is)\s+(?:best|wise|better)\s+to|good\s+(?:time|idea)\s+to|make\s+sure\s+to|remember\s+to|be\s+sure\s+to|try\s+(?:not\s+)?to|avoid\s+(?:making|rushing|spending|overdoing|taking)|do\s+not\s+(?:rush|push|force|overspend)|don't\s+(?:rush|push|force|overspend)|i\s+recommend|we\s+recommend|best\s+to\s+\w+)\b|^(?:focus|keep|stay|wait|take|watch|rest|slow|lean|save|hold|guard|protect|check|stick|pace)\b(?!\s+(?:is|was|were|has|had|leans|leaned|shifts|shifted|turns|turned|moves|moved|goes|went|stays|stayed|falls|fell|rises|rose|sits|sat|comes|came|grows|grew|tilts|tilted|returns|returned|settles|settled|drifts|drifted|gets|got|becomes|became|seems|seemed)\b)/i;   // 「Focus leans toward…」是名词开头的判断，不算建议
const HEDGE2 = /\b(?:if\s+(?:you\s+were|you're|still)\s+(?:in\s+school|studying|at\s+university)|if\s+(?:you\s+were|already)\s+working)\b.*\b(?:if\s+(?:you|already)|otherwise|or\s+if)\b|(?:studying|in\s+school|at\s+university)\s*[;/]\s*(?:working|in\s+a\s+job)/i;
const FACT_PAST = /\b(grad\s+school|graduate\s+school|master'?s\s+degree|phd|doctorate|doctoral|thesis\s+advisor|dissertation)\b/i;
const JARGON = /\b(BaZi|Zi\s*Wei|Western\s+astrology|Vedic|KP|mahadasha|antardasha|pratyantardasha|dasha|Firdaria|Saturn\s+return|Sade\s+Sati|Day\s+Master|Ten\s+Gods|Direct\s+Officer|Seven\s+Killings|Direct\s+Wealth|Indirect\s+Wealth|Eating\s+God|Hurting\s+Officer|Direct\s+Resource|Indirect\s+Resource|Rob\s+Wealth|Hua\s+(?:Lu|Quan|Ke|Ji)|Life\s+Palace|Career\s+Palace|Wealth\s+Palace|Travel\s+Palace|Property\s+Palace|Fortune\s+Palace|Health\s+Palace|Friends\s+Palace|Parents\s+Palace|Siblings\s+Palace|Children\s+Palace|Spouse\s+Palace|Jupiter|Saturn|Venus|Mars|Mercury|Uranus|Neptune|Pluto|Midheaven|Ascendant|nakshatra|planetary\s+hour|decade\s+cycle|decade\s+palace|annual\s+pillar|monthly\s+pillar|daily\s+pillar|hour\s+pillar|\d+(?:st|nd|rd|th)\s+house)\b/i;

const ASSUME = /\b(husband|wife|husbands|wives|boyfriend|girlfriend|spouse|fianc[eé]e?|marriage|married|wedding|parenting|childcare|baby|babies|toddler|toddlers)\b/i;
const KID = /\b(child|children|kid|kids|son|sons|daughter|daughters|offspring)\b/i;
const KID_OK = /\bif you have children\b/i;

const WORK_BAND = /青年|壮年|中年|老年|\b(young\s+adult|prime|midlife|senior|working)\b/i;
const STUDENT_BAND = /初中|高中|\b(middle\s+school|high\s+school)\b/i;
const UNI_BAND = /大学阶段|本科毕业前后|\b(university|college|undergraduate)\b/i;
const JOBSEEK = /\b(apply(?:ing)?\s+for\s+jobs?|job\s+(?:hunt|hunting|search|applications?)|send(?:ing)?\s+resumes?|campus\s+recruiting|new\s+grad(?:uate)?)\b/i;
const WORKLIFE = /\b(office|workplace|coworkers?|colleagues?|boss|manager|salary|paycheck|onboarding|job\s+search)\b/i;
const MIXED = /\b(school|study|studying|classes|exams?|courses?)\b[^.;]*(job\s+(?:hunt|search)|resumes?|onboarding|office|workplace)|\b(job\s+(?:hunt|search)|resumes?|onboarding|office|workplace)\b[^.;]*(school|study|studying|classes|exams?|courses?)/i;

const TWO_HOUR = /\b(?:two[- ]hour|2[- ]?hour|double[- ]hour|shichen|(?:Zi|Chou|Yin|Mao|Chen|Si|Wu|Wei|Shen|You|Xu|Hai)\s+(?:double[- ]?)?hour)\b/i;
const CLOCK_RANGE = /\b(?:[01]?\d|2[0-3]):[0-5]\d\s*[–—-]\s*(?:[01]?\d|2[0-3]):[0-5]\d\b/;

function plainOf(e) {
  const o = [];
  const push = (k, p, v) => { if (typeof v === 'string' && v) o.push([k, p, v]); };
  push('mainLine', 'mainLine', e.mainLine);
  (e.events || []).forEach((x, i) => {
    if (!x) return;
    push('takeaway', `events[${i}].takeaway`, x.takeaway);
    push('goodFor', `events[${i}].goodFor`, x.goodFor);
    push('watchFor', `events[${i}].watchFor`, x.watchFor);
    push('checkAgainst', `events[${i}].checkAgainst`, x.checkAgainst);
  });
  Object.entries(e.systems || {}).forEach(([s, x]) => push('plain', `systems.${s}.plain`, x && x.plain));
  PICKS.forEach((k) => (e[k] || []).forEach((x, i) => push('pickTakeaway', `${k}[${i}].takeaway`, x && x.takeaway)));
  return o;
}

const SHAPE = {
  DY: { min: 3, max: 4, picks: ['bestYears', 'hardYears'], who: 'year' },
  Y: { min: 3, max: 4, picks: ['bestMonths', 'hardMonths'], who: 'month' },
  M: { min: 2, max: 3, picks: ['bestDays', 'hardDays'], who: 'day' },
  D: { min: 2, max: 3, picks: [] },
  H: { min: 2, max: 3, picks: [] },
};

function shapeHits(lv, e, it) {
  const h = [], sp = SHAPE[lv];
  if (!sp) return [`Unknown bar level "${lv}"`];
  const cand = lv === 'Y'
    ? (it && (it.months_in_year ?? it.这一年里的月份 ?? it.monthsInYear ?? it.months))
    : lv === 'M'
      ? (it && (it.days_in_month ?? it.这个月里的日子 ?? it.daysInMonth ?? it.days))
      : true;
  if (!e || typeof e !== 'object' || Array.isArray(e)) return ['Bar entry must be an object (set the bar to null if you cannot complete it)'];
  if (typeof e.mainLine !== 'string' || !e.mainLine.trim()) h.push('missing "mainLine"');
  if (!Array.isArray(e.events) || e.events.length < sp.min || e.events.length > sp.max) {
    h.push(`"events" must have ${sp.min}–${sp.max} items`);
  } else {
    e.events.forEach((x, i) => {
      if (!x || typeof x.takeaway !== 'string' || !x.takeaway.trim()) h.push(`events[${i}] missing "takeaway"`);
      if (!x || typeof x.tag !== 'string' || !x.tag.trim()) h.push(`events[${i}] missing "tag"`);
      if (!x || !x.evidence || typeof x.evidence !== 'object' || !Object.values(x.evidence).some((v) => typeof v === 'string' && v.trim())) {
        h.push(`events[${i}].evidence must cite at least one system`);
      }
    });
  }
  if (!e.systems || typeof e.systems !== 'object' || !SYS.every((s) => e.systems[s] && typeof e.systems[s].plain === 'string' && typeof e.systems[s].terms === 'string')) {
    h.push('"systems" must include BaZi, ZiWei, Western, and Vedic, each with "plain" and "terms"');
  }
  if (cand) {
    for (const k of sp.picks) {
      if (!Array.isArray(e[k]) || e[k].length < 1 || e[k].length > 3 || e[k].some((x) => !x || typeof x.takeaway !== 'string' || !x.takeaway.trim() || x[sp.who] == null || typeof x.evidence !== 'string')) {
        h.push(`"${k}" must have 1–3 items, each with "${sp.who}", "takeaway", and "evidence"`);
      }
    }
  }
  return h;
}

function changeDates(lv, it) {
  const vedic = (it && ((it.因素 && it.因素.印占) || (it.factors && (it.factors.Vedic || it.factors.印占)))) || [];
  const f = Array.isArray(vedic) ? vedic.join('; ') : String(vedic || '');
  const out = [];
  if (lv === 'Y') {
    const y = String((it && it.key) || '').slice(1);
    for (const m of f.matchAll(/（(\d{4})-(\d{2})-(\d{2}) 起）|\((?:from|starting|begins?)\s+(\d{4})-(\d{2})-(\d{2})\)/gi)) {
      const yy = m[1] || m[4], mm = m[2] || m[5], dd = m[3] || m[6];
      if (yy === y) out.push({ m: +mm, d: +dd });
    }
  } else {
    for (const m of f.matchAll(/(?:(\d{4})-(\d{2})-(\d{2}) ?)?(\d{2}:\d{2})? 起换成这个|(?:switches?|changes?|shifts?)\s+(?:to\s+this\s+)?(?:from|at|on)\s+(?:(\d{4})-(\d{2})-(\d{2})\s*)?(\d{2}:\d{2})?/gi)) {
      const mo = m[2] || m[5], dd = m[3] || m[6], hm = m[4] || m[7];
      out.push({ m: mo ? +mo : null, d: dd ? +dd : null, hm: hm || null });
    }
  }
  return out;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function saysDate(txt, x, lv) {
  const t = txt.trim();
  if (x.hm && (lv === 'H' || lv === 'D') && t.includes(x.hm)) return true;
  if (x.m == null) return false;
  const mm = String(x.m).padStart(2, '0'), dd = String(x.d).padStart(2, '0');
  const ms = MONTHS_SHORT[x.m - 1], ml = MONTHS_LONG[x.m - 1];
  const formats = [
    `${mm}-${dd}`,
    `${x.m}/${x.d}`,
    `${ms} ${x.d}`,
    `${ml} ${x.d}`,
    `${x.d} ${ms}`,
    `${x.d} ${ml}`,
  ];
  if (formats.some((f) => new RegExp(`\\b${f.replace('/', '\\/')}(?:st|nd|rd|th)?\\b`, 'i').test(t))) return true;
  if ((lv === 'D' || lv === 'M') && new RegExp(`\\b(?:day\\s+)?${x.d}(?:st|nd|rd|th)\\b`, 'i').test(t)) return true;
  return false;
}

// Current bars: does advice point at a year, month, or day that is already past? Returns the date mentioned, or null.
const MON = '(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?';
export function goneDate(lv, v, it) {
  const s = v.replace(/\bnext\s+(?:year|[A-Z][a-z]+)\b.*/g, '');
  if (lv === 'DY') { const g = it.past_years_in_decade || []; return (s.match(/\b20\d\d\b/g) || []).find((y) => g.includes(+y)) || null; }
  if (lv === 'Y') {
    const g = it.months_already_past || [];
    for (const m of s.matchAll(new RegExp('\\b' + MON + '(?=\\W|$)', 'g'))) {
      if (m[0] === 'May' && /^\s+[a-z]/.test(s.slice(m.index + 3)) && !/^\s+(?:and|or|to|through|for|is|was)\b/.test(s.slice(m.index + 3))) continue;   // "May bring…" is a verb
      if (g.includes(MONTHS_SHORT.indexOf(m[1]) + 1)) return m[0];
    }
  }
  if (lv === 'M') {
    const g = it.days_already_past || [];
    for (const m of s.matchAll(new RegExp('\\b' + MON + '\\s+(\\d{1,2}(?:\\s*(?:,|and|&|to|–|-)\\s*\\d{1,2})*)', 'g'))) {
      const h = m[2].match(/\d{1,2}/g).find((n) => g.includes(MONTHS_SHORT.indexOf(m[1]) + 1 + '/' + +n));
      if (h) return m[1] + ' ' + h;
    }
  }
  return null;
}

export function checkEntry(lv, e, it = {}) {
  const hits = shapeHits(lv, e, it);
  if (hits.length) return hits;

  const st = STATE_MAP[it.状态 ?? it.state ?? it.status] || '';
  const plain = plainOf(e);
  const mv = +((String(it.travel_signals ?? it.迁动迹象 ?? it.moveSigns ?? '').match(/^(\d+)\s*(?:套|systems?)/i) || [])[1] || 0);

  if (st === 'Past') {
    e.events.forEach((x, i) => {
      if (x.goodFor || x.watchFor) hits.push(`events[${i}]: this bar is Past; leave "goodFor" and "watchFor" empty and write "checkAgainst" instead`);
      if (!x.checkAgainst || !x.checkAgainst.trim()) hits.push(`events[${i}]: this bar is Past; "checkAgainst" is required (at the level of graduation, changing cities, or changing jobs)`);
      if (x.checkAgainst && MOVE.test(x.checkAgainst) && mv < 3) {
        hits.push(`events[${i}].checkAgainst ("${x.checkAgainst}"): only ${mv} system(s) show relocation signs; choose a pattern supported by at least two systems instead of moving cities/relocating`);
      }
    });
    for (const [k, p, v] of plain) {
      if (k !== 'goodFor' && k !== 'watchFor' && ADVICE.test(v)) hits.push(`${p} ("${v}"): this bar is Past; state the judgement only, without giving advice`);
      if (HEDGE2.test(v)) hits.push(`${p} ("${v}"): for a Past bar, commit to one reading instead of hedging both ways`);
      const f = v.match(FACT_PAST);
      if (f) hits.push(`${p} ("${v}"): contains overly specific detail "${f[0]}" not in the chart factors; keep it at the level of graduation, changing cities, or changing jobs`);
    }
  } else if (st === 'Current' || st === 'Ahead') {
    e.events.forEach((x, i) => {
      if (x.checkAgainst && x.checkAgainst.trim()) hits.push(`events[${i}]: this bar is ${st}; leave "checkAgainst" empty`);
    });
  }

  for (const [k, p, v] of plain) {
    const a = v.match(ASSUME);
    if (a) hits.push(`${p} ("${v}"): assumes a specific relationship or family setup ("${a[0]}"); use "partner", "close relationships", or "people close to you" instead`);
    if (KID.test(v) && !KID_OK.test(v)) hits.push(`${p} ("${v}"): mentions children directly; lead with work, mentees, or romance, or phrase with "if you have children"`);
    const m = v.match(JARGON);
    if (m) hits.push(`${p} ("${v}"): contains astrology jargon ("${m[0]}"); keep technical terms inside "evidence" and "terms" only`);
    const wc = words(v);
    if (wc > LIM[k]) hits.push(`${p} (${wc} words > ${LIM[k]}): shorten to ${LIM[k]} words or fewer`);
  }

  if (st === 'Current') for (const [k, p, v] of plain) {
    const g = (k === 'goodFor' || k === 'watchFor') && goneDate(lv, v, it);
    if (g) hits.push(`${p} ("${v}"): ${g} is already past; "goodFor" and "watchFor" must point from today onward`);
  }

  // Word limits on evidence and terms
  (e.events || []).forEach((x, i) => {
    for (const [s, v] of Object.entries((x && x.evidence) || {})) {
      if (typeof v !== 'string' || !v.trim()) continue;
      const wc = words(v);
      if (wc > LIM.evidence) hits.push(`events[${i}].evidence.${s} (${wc} words > ${LIM.evidence}): shorten to ${LIM.evidence} words or fewer`);
    }
  });
  for (const [s, x] of Object.entries(e.systems || {})) {
    if (x && typeof x.terms === 'string' && x.terms.trim()) {
      const wc = words(x.terms);
      if (wc > LIM.terms) hits.push(`systems.${s}.terms (${wc} words > ${LIM.terms}): shorten to ${LIM.terms} words or fewer`);
    }
  }

  const strs = [];
  const walk = (o, p) => {
    if (typeof o === 'string') strs.push([p, o]);
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}.${k}` : k);
  };
  walk(e, '');

  for (const [p, s] of strs) {
    const sh = singles(s);
    if (sh.length) hits.push(`${p} ("${s.slice(0, 60)}"): clean up ${sh.join(', ')}`);
    for (const [re, msg] of RX) {
      if (re.test(s)) hits.push(`${p} ("${s.slice(0, 60)}"): ${msg}`);
    }
  }

  // Two-hour block readings must include clock times (e.g. "Hai double-hour (20:40–22:40)")
  const allText = strs.map(([, s]) => s).join(' ');
  const plainText = plain.map(([, , v]) => v).join(' ');
  if (TWO_HOUR.test(plainText) && !CLOCK_RANGE.test(plainText)) {
    hits.push('a reading mentioning a two-hour block must include clock times (e.g. "Hai double-hour (20:40–22:40)")');
  } else if ((lv === 'H' || TWO_HOUR.test(allText)) && !CLOCK_RANGE.test(allText)) {
    hits.push('a reading for or mentioning a two-hour block must include clock times (e.g. "20:40–22:40")');
  }

  // Transition dates from Vedic factors
  const main = [e.mainLine, ...(e.events || []).map((x) => x.takeaway)].filter((v) => typeof v === 'string');
  for (const x of changeDates(lv, it)) {
    if (!main.some((v) => saysDate(v, x, lv))) {
      const w = x.m != null ? `${MONTHS_SHORT[x.m - 1]} ${x.d}${x.hm ? ' ' + x.hm : ''}` : x.hm;
      hits.push(`a cycle shift occurs on ${w} (in the factors); mention this date in "mainLine" or an event "takeaway" and contrast before vs. after`);
    }
  }

  const band = String(it.life_stage ?? it.人生阶段 ?? it.lifeStage ?? '');
  if (st === 'Past' && (lv === 'Y' || lv === 'DY' || lv === 'M')) {
    for (const [, p, v] of plain) {
      if (WORK_BAND.test(band) && JOBSEEK.test(v)) hits.push(`${p} ("${v}"): life stage is "${band}" (already working); avoid new-grad job-hunting phrasing (changing jobs is fine)`);
      if (STUDENT_BAND.test(band) && WORKLIFE.test(v)) hits.push(`${p} ("${v}"): life stage is "${band}" (still in school); write about studies, exams, and teachers instead of office/salary`);
      if (/\bif\s+(?:already\s+)?working\b|\bif\s+(?:still\s+)?in\s+school\b|\bif\s+employed\b|\bif\s+studying\b/i.test(v)) hits.push(`${p} ("${v}"): for a Past bar, pick the interpretation most supported by the factors instead of hedging`);
      if (UNI_BAND.test(band) && MIXED.test(v)) hits.push(`${p} ("${v}"): for a Past bar, choose one primary track rather than mixing school and job-hunting in one sentence`);
    }
  }

  if (lv === 'D') {
    const vedic = (it.因素 && it.因素.印占) || (it.factors && (it.factors.Vedic || it.factors.印占)) || [];
    const f = Array.isArray(vedic) ? vedic.join('; ') : String(vedic || '');
    const all = JSON.stringify(e);
    // The brief prints these factors in English ("Naidhana (most demanding)", "Transiting Moon is in House 8 from the natal Moon"); match that wording
    const HARD_DAY = /杀宿|\bnaidhana\b|\bvadha\b/i;
    if (HARD_DAY.test(f) && !(HARD_DAY.test(all) && plain.some(([, , v]) => /\b(friction|resistance|uphill|taxing|heavy|drag|slow|stuck|tough|effort)\b/i.test(v)))) {
      hits.push('this day is Naidhana (the most demanding of the nine nakshatra days): write "Naidhana" in the Vedic evidence and note the extra friction or effort in "mainLine" or an event "takeaway"');
    }
    if ((/过境月亮在本命月亮起第8宫/.test(f) || /moon[^;]*\b(?:house 8|8th house)\b[^;]*natal moon/i.test(f)) && !plain.some(([, , v]) => /\b(tired|fatigue|drained|low\s+energy|low\s+mood|rest|wind\s+down|take\s+it\s+easy)\b/i.test(v))) {
      hits.push('the transiting Moon is in House 8 from the natal Moon: note lower energy or fatigue in "mainLine" or an event "takeaway" and suggest resting earlier');
    }
  }

  return hits;
}
