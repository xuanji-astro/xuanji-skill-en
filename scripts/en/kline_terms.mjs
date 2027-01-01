// Display-only Life K-Line terminology. Canonical API keys and values stay unchanged;
// this layer is applied only when text is shown or included in an English brief.
// SPDX-License-Identifier: Apache-2.0
import { ENGLISH_TERMS } from './localize.mjs';

const FROM_GLOSSARY = [
  '八字','紫微','印占','西洋','四柱','天干','地支','日主','大运','流年','流月','小限','大限',
  '比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印','比劫','食伤','官杀',
  '太阳','月亮','水星','金星','火星','木星','土星','天王星','天王','海王星','海王','冥王星','冥王',
  '凯龙','北交点','南交点','罗睺','计都','白羊','金牛','双子','巨蟹','狮子','处女','天秤','天蝎','射手','摩羯','水瓶','双鱼',
  '上升','天顶','合相','六合','刑','拱','冲','合','相位','逆行','顺行','回归','土星回归','木星回归',
  '命宫','夫妻','财帛','迁移','官禄','交友','福德','父母','子女','兄弟','疾厄','田宅','身宫',
  '化禄','化权','化科','化忌','天机','武曲','天同','廉贞','天府','太阴','贪狼','巨门','天相','天梁','破军',
  '天魁','天钺','左辅','右弼','文昌','文曲','地空','地劫','擎羊','陀罗','铃星','天喜','红鸾',
  '甲','乙','丙','丁','戊','己','庚','辛','壬','癸','子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥',
  '木','火','土','金','水','娄','胃','昴','毕','觜','参','井','鬼','柳','张','翼','轸','亢','氐','尾','箕','斗','危','室','壁','奎',
  '工作','学习','感情','家庭','人际','自我','事业','身体','健康','朋友','财富','钱','年','月','日','时','分','周',
];

export const KLINE_TERMS = {
  '执天玄玑': '执天玄玑', // brand seal: intentionally unchanged
  '玄': '玄', // brand monogram
  '人生K线': 'Life K-Line', '我的人生': 'My Life', '编的盘': 'Fictional Chart',
  '四套合成': 'Four-system composite', '四套': 'four systems', '四套都在说话': 'All four systems speaking',
  '顺风区': 'Tailwind zone', '逆风区': 'Headwind zone', '顺风': 'Tailwind', '逆风': 'Headwind',
  '平常线': 'Baseline (50)', '平常': 'baseline', '回升': 'Rising', '回落': 'Falling',
  '会碰到的事': 'What may come up', '结论': 'Takeaway', '几套平均': 'Avg. of systems', '四套平均': 'Avg. of four systems',
  '对一对': 'Check it against your life', '适合': 'Good for', '留意': 'Watch for', '印证': 'Check',
  '事多不多': 'Activity', '自选表': 'Watchlist', '商品': 'Symbol', '最新': 'Last', '涨跌%': 'Chg%', '涨跌': 'Chg',
  '大周期': 'Long cycles', '八字大运': 'BaZi decade cycle', '紫微大限': 'Zi Wei decade palace',
  '印占大运': 'Vedic dasha', '西洋法达': 'Firdaria', '法达': 'Firdaria',
  '四套评级': 'Four-system rating', '强烈顺风': 'Strong tailwind', '强烈逆风': 'Strong headwind',
  '中性': 'Neutral', '关键统计': 'Key stats', '基本面': 'Fundamentals (the birth chart)',
  '技术面': 'Technicals (the K-line)', '推演': 'Projected', '已过': 'Past', '正在走': 'Current', '往后': 'Ahead',
  '时辰': 'double-hour', '刻': '15m', '大运': 'Decade cycle', '分运': 'Sub-period', '小运': 'Minor period',
  '今天': 'Today', '放大镜': 'Loupe', '回放': 'Replay', '指标': 'Indicators',
  '蜡烛': 'Candles', '平均K线': 'Heikin Ashi', '美国线': 'Bars', '折线': 'Line', '面积': 'Area',
  '热力图': 'Heatmap', '季节性': 'Seasonals', '比较': 'Compare', '测量': 'Measure', '截图': 'Snapshot',
  '校准出生时间': 'rectify your birth time', '去执天玄玑校准出生时间': 'Rectify your birth time on Xuanji',
  '节气月': 'solar-term month', '共振年': 'Resonance year', '共振': 'Resonance',
  '立春': 'Start of Spring', '惊蛰': 'Awakening of Insects', '清明': 'Clear and Bright', '立夏': 'Start of Summer',
  '芒种': 'Grain in Ear', '小暑': 'Minor Heat', '大暑': 'Major Heat', '立秋': 'Start of Autumn', '白露': 'White Dew',
  '寒露': 'Cold Dew', '立冬': 'Start of Winter', '大雪': 'Major Snow', '小寒': 'Minor Cold', '冬至': 'Winter Solstice',
  '夏至': 'Summer Solstice', '春分': 'Spring Equinox', '秋分': 'Autumn Equinox', '雨水': 'Rain Water', '谷雨': 'Grain Rain',
  '小满': 'Grain Buds', '处暑': 'End of Heat', '霜降': 'Frost Descent', '小雪': 'Minor Snow', '大寒': 'Major Cold',
  '鼠': 'Rat', '牛': 'Ox', '虎': 'Tiger', '兔': 'Rabbit', '龙': 'Dragon', '蛇': 'Snake', '马': 'Horse',
  '羊': 'Goat', '猴': 'Monkey', '鸡': 'Rooster', '狗': 'Dog', '猪': 'Pig',
  '安宿': 'Anuradha day', '本宿': 'Janma day', '财宿': 'Sampat day', '难宿': 'Vipat day', '阻宿': 'Pratyak day',
  '成宿': 'Sadhana day', '杀宿': 'Naidhana day', '友宿': 'Mitra day', '挚友宿': 'Parama Mitra day',
  '本宿日': 'Janma day', '财宿日': 'Sampat day', '难宿日': 'Vipat day', '安宿日': 'Anuradha day',
  '阻宿日': 'Pratyak day', '成宿日': 'Sadhana day', '杀宿日': 'Naidhana day', '友宿日': 'Mitra day', '挚友宿日': 'Parama Mitra day',
  '星宿九分': 'Nakshatra nine-part rhythm', '月宿': 'Nakshatra', '星宿': 'Nakshatra', '七年半': 'Sade Sati',
  '过境': 'Transit', '行星时': 'planetary hour', '时主': 'hour lord', '运主星': 'period lord', '运主': 'period lord',
  '本命年': 'birth-branch year', '冲太岁': 'opposing the birth-year branch', '岁运并临': 'annual and decade cycles repeat',
  '伏吟': 'Fu Yin (repeated pillar)', '驿马': 'Travelling Horse', '空亡': 'Void (Kong Wang)',
  '空宫': 'empty palace', '无主星': 'No major stars', '身强': 'Strong Day Master', '身弱': 'Weak Day Master',
  '本地': 'local', '当地': 'local', '秒': 'seconds', '分钟': 'minutes', '小时': 'hours', '天': 'days',
  '开': 'Open', '高': 'High', '低': 'Low', '收': 'Close', '分': 'points', '岁': 'years old',
  '前': 'before', '后': 'after', '起': 'from', '主': 'ruler', '宫': 'House', '星': 'star',
  // data keys kept in the page logic, shown in English
  '年支': 'year branch', '月支': 'month branch', '日支': 'day branch', '时支': 'hour branch', '柔和': 'gentle', '紧张': 'tense',
};
for (const k of FROM_GLOSSARY) if (ENGLISH_TERMS[k] && !KLINE_TERMS[k]) KLINE_TERMS[k] = ENGLISH_TERMS[k];
// 紫微宫名带「宫」的写法（页面 pnm() 会补上「宫」）：整个换成宫名，别拆成 Palace＋House
for (const p of ['兄弟','夫妻','子女','财帛','疾厄','迁移','交友','仆役','官禄','田宅','福德','父母']) {
  const en = KLINE_TERMS[p] || ENGLISH_TERMS[p];
  if (en && !KLINE_TERMS[p + '宫']) KLINE_TERMS[p + '宫'] = en;
}
// 四化单写一个字时（「化{禄}」由页面拼出来）
Object.assign(KLINE_TERMS, { '禄': 'Lu', '权': 'Quan', '科': 'Ke', '忌': 'Ji' });
// 接口年K数据里带出来的短词（12-04 照编的盘扫出来的），整词换，别拆成单字
Object.assign(KLINE_TERMS, {
  '岁运天克地冲': 'Decade and annual pillars clash in stem and branch', '流年天克地冲日柱': 'Annual pillar clashes the Day pillar in stem and branch',
  '天克地冲': 'stem-and-branch clash', '流年冲月令': 'Annual cycle clashes the month branch', '冲月令': 'clashes the month branch',
  '伏吟日柱': 'Fu Yin with the Day pillar (repeated pillar)', '交运': 'Decade cycle change',
  '大限照流年': 'Decade palace linked to the annual palace', '会照': 'linked palace', '入命': 'in the Life Palace', '冲命': 'opposite the Life Palace',
  '北交': 'North Node', '南交': 'South Node', '昼': 'day birth', '夜': 'night birth', '阴': 'Yin', '阳': 'Yang',
  '（喜）': '(supportive)', '（忌）': '(challenging)', '喜': 'supportive', '顺': 'tailwind', '逆': 'headwind', '格': 'structure',
  '水二局': 'Water Bureau 2', '木三局': 'Wood Bureau 3', '金四局': 'Metal Bureau 4', '土五局': 'Earth Bureau 5', '火六局': 'Fire Bureau 6',
});
// Short chart names differ from the long names used in prose.
Object.assign(KLINE_TERMS, { '八字': 'BaZi', '紫微': 'Zi Wei', '西洋': 'Western', '印占': 'Vedic' });

const ascii = (value) => JSON.stringify(value).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
export const KLINE_TERM_LIST = Object.entries(KLINE_TERMS).filter(([a, b]) => a && a !== b).sort((a, b) => b[0].length - a[0].length);

function plainTerms(input) {
  let s = String(input ?? '');
  // 换上的词两头先做记号：两个词挨着、或贴着英文字母数字时补一个空格（「流年巨门」→ Annual cycle Ju Men）
  for (const [from, to] of KLINE_TERM_LIST) if (s.includes(from)) s = s.split(from).join('\u0001' + to + '\u0002');
  s = s.replace(/\u0002\u0001/g, ' ').replace(/([A-Za-z0-9])\u0001/g, '$1 ').replace(/\u0002([A-Za-z0-9])/g, ' $1').replace(/[\u0001\u0002]/g, '');
  return s.replace(/、/g, ', ').replace(/；/g, '; ').replace(/：/g, ': ').replace(/，/g, ', ')
    .replace(/（/g, ' (').replace(/）/g, ') ').replace(/[ \t]+/g, ' ').replace(/\s+([,.;)])/g, '$1').replace(/\(\s+/g, '(').trim();
}

// Translate text nodes and user-facing attributes, never data-* attributes or tags.
export function enTerms(value) {
  if (typeof value === 'string') {
    if (!/<[a-z!/]/i.test(value)) return plainTerms(value);
    return value.split(/(<[^>]*>)/g).map((part) => {
      if (!part.startsWith('<')) {   // 标签之间的空格要留着（「<b>12:00</b> 当地」去掉空格就粘成 12:00local）
        const m = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
        return m[1] + plainTerms(m[2]) + m[3];
      }
      return part.replace(/\b(title|placeholder|aria-label)=(["'])(.*?)\2/gi, (_, k, q, v) => `${k}=${q}${plainTerms(v)}${q}`);
    }).join('');
  }
  if (Array.isArray(value)) return value.map(enTerms);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = enTerms(v);
    return out;
  }
  return value;
}

// Used by the generator so the browser receives exactly the same function and map.
export const KLINE_RUNTIME = `const KLINE_TERMS=Object.fromEntries(${JSON.stringify(KLINE_TERM_LIST).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))});\nconst KLINE_TERM_LIST=Object.entries(KLINE_TERMS).sort((a,b)=>b[0].length-a[0].length);\n${plainTerms.toString()}\n${enTerms.toString()}\n`;
