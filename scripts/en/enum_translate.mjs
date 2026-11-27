// Fixed-vocabulary fields in Vedic and Zi Wei chart data, translated in place before rendering.
// These are enums and structured labels (not free-form statements), so they do not belong in the
// per-report translations map; free-form text still goes through TRANSLATION_MISSING.
// Copyright 2026 杭州强势播传文化影视传媒有限公司
// SPDX-License-Identifier: Apache-2.0

const AVASTHA = { '幼': 'Infant', '少': 'Young', '壮': 'Mature', '老': 'Old', '死': 'Dead' };
const VIM_GRADE = { '优': 'Excellent', '良': 'Good', '中': 'Average', '弱': 'Weak' };
const TITHI = { '黑分新月': 'Amavasya (new moon)', '白分满月': 'Purnima (full moon)' };

export function translateVedicEnums(chart) {
  if (!chart || typeof chart !== 'object') return chart;
  for (const p of Object.values(chart.planets || {})) if (p && p.avastha && AVASTHA[p.avastha]) p.avastha = AVASTHA[p.avastha];
  for (const p of Object.values(chart.vimshopaka || {})) if (p && p.grade && VIM_GRADE[p.grade]) p.grade = VIM_GRADE[p.grade];
  if (chart.panchang && TITHI[chart.panchang.tithi_name]) chart.panchang.tithi_name = TITHI[chart.panchang.tithi_name];
  return chart;
}

const BUREAU = { '水二局': 'Water Two Bureau', '木三局': 'Wood Three Bureau', '金四局': 'Metal Four Bureau', '土五局': 'Earth Five Bureau', '火六局': 'Fire Six Bureau' };
const LUNAR_MONTH = { '正月': '1st lunar month', '二月': '2nd lunar month', '三月': '3rd lunar month', '四月': '4th lunar month', '五月': '5th lunar month', '六月': '6th lunar month', '七月': '7th lunar month', '八月': '8th lunar month', '九月': '9th lunar month', '十月': '10th lunar month', '冬月': '11th lunar month', '腊月': '12th lunar month' };
const MONTH_NUM = { '正': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '冬': 11, '腊': 12 };
const DIGIT = { '〇': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
const GAN = { '甲': 'Jia', '乙': 'Yi', '丙': 'Bing', '丁': 'Ding', '戊': 'Wu', '己': 'Ji', '庚': 'Geng', '辛': 'Xin', '壬': 'Ren', '癸': 'Gui' };
const ZHI = { '子': 'Zi', '丑': 'Chou', '寅': 'Yin', '卯': 'Mao', '辰': 'Chen', '巳': 'Si', '午': 'Wu', '未': 'Wei', '申': 'Shen', '酉': 'You', '戌': 'Xu', '亥': 'Hai' };

const dayNum = (s) => {
  if (!s) return null;
  if (s.startsWith('初')) return DIGIT[s[1]];
  if (s === '十') return 10;
  if (s.startsWith('十')) return 10 + (DIGIT[s[1]] || 0);
  if (s.startsWith('廿')) return s.length > 1 ? 20 + DIGIT[s[1]] : 20;
  if (s.startsWith('卅')) return s.length > 1 ? 30 + DIGIT[s[1]] : 30;
  return DIGIT[s] ?? null;
};

// '六月廿七' -> '6th lunar month 27'；'闰五月' handled by the caller through monthName
const lunarMonthDay = (text) => {
  const m = text && text.match(/^(闰?[正二三四五六七八九十冬腊一二三四五六七八九]+月)(.*)$/);
  if (!m) return null;
  const leap = m[1].startsWith('闰');
  const num = MONTH_NUM[m[1].replace(/^闰/, '').replace(/月$/, '')];
  const d = dayNum(m[2]);
  if (!num || !d) return null;
  return `${leap ? 'leap ' : ''}${num}th lunar month ${d}`.replace(/1th/, '1st').replace(/2th/, '2nd').replace(/3th/, '3rd');
};

// '一九九〇年六月廿七' -> '27th day of the 6th lunar month, 1990'
const lunarDateText = (text) => {
  const m = text && text.match(/^([〇一二三四五六七八九]{4})年(.+)$/);
  if (!m) return null;
  const year = [...m[1]].map((c) => DIGIT[c]).join('');
  const md = lunarMonthDay(m[2]);
  return md ? `${md}, ${year} (lunar)` : null;
};

// '庚午年六月廿七 辰时' -> 'Gengwu year, 6th lunar month 27, Chen hour'
const ganzhiDateText = (text) => {
  const m = text && text.match(/^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])年(.+?)(?:\s+([子丑寅卯辰巳午未申酉戌亥])时)?$/);
  if (!m) return null;
  const md = lunarMonthDay(m[3]);
  if (!md) return null;
  return `${GAN[m[1]]}${ZHI[m[2]].toLowerCase()} year, ${md}${m[4] ? `, ${ZHI[m[4]]} hour` : ''}`;
};

const monthName = (s) => {
  if (!s) return s;
  const leap = s.match(/^闰(.+)月\(([上下])\)$/);
  if (leap) {
    const num = MONTH_NUM[leap[1]] ?? DIGIT[leap[1]];
    if (num) return `Leap ${num}th lunar month (${leap[2] === '上' ? 'first half' : 'second half'})`.replace(/1th/, '1st').replace(/2th/, '2nd').replace(/3th/, '3rd');
  }
  return LUNAR_MONTH[s] || s;
};

export function translateZiweiEnums(chart) {
  if (!chart || typeof chart !== 'object') return chart;
  if (BUREAU[chart.five_elements]) chart.five_elements = BUREAU[chart.five_elements];
  if (chart.lunar) {
    const t = lunarDateText(chart.lunar.text); if (t) chart.lunar.text = t;
    const g = ganzhiDateText(chart.lunar.ganzhi_text); if (g) chart.lunar.ganzhi_text = g;
  }
  for (const y of (chart.now && chart.now.years) || []) for (const mo of y.months || []) mo.month = monthName(mo.month);
  return chart;
}
