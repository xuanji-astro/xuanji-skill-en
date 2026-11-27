import { EN_PHRASES } from './phrases.mjs';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const ENGLISH_TERMS = {
  '这份报告需要打开 JavaScript 才能显示。': 'This report needs JavaScript to display.',
  '这份报告分四卷': 'Four parts in this report', '点一下就跳过去': 'Select a part to jump to it',
  '存为 PDF': 'Save as PDF', '展开看': 'Read more', '更多问题': 'More questions', '回到对话里，直接问我。': 'Return to the conversation and ask me directly.',
  '接下来可以问我': 'What you can ask next', '挑一句，回到对话里发给玄玑': 'Choose one and send it to Xuanji in the conversation.',
  '点住这句就能复制': 'Press and hold to copy', '会接到': 'Continues to', '到时候，回来发这一句': 'When the time comes, send this message',
  '一句话记住': 'Remember this', '军师谏言': 'Trusted perspectives', '想看得更细': 'For a closer reading',
  '解读仅供参考，不承诺特定结果，不替代法律、投资、医疗等专业意见。': 'This interpretation is for reflection only. No outcome is guaranteed. It is not a substitute for legal, investment, medical, or other professional advice.',
  '创始人微信': 'Founder on WeChat', '备注': 'Note', '创始人亲自看你这张紫微盘': 'A personal Zi Wei reading from the founder',
  '大限流年细到哪一年': 'Decade and annual cycles examined year by year', '跟八字、星盘合起来看': 'Integrated with BaZi and Western astrology',
  '玄玑看见的你': 'What Xuanji sees in you', '你现在最值得接着问': 'The most useful questions to ask next',
  '还有一件事没定下来': 'One question remains open', '查看依据': 'Evidence and sources', '上篇引用': 'Cited above',
  '图表数据格式无效': 'Invalid chart data', '已隐藏': 'redacted', '不准': 'Not like me', '部分准': 'Partly like me',
  '你说这句不像你': 'You said this does not sound like you', '你说这句部分像你': 'You said this partly sounds like you',
  '已确认': 'Confirmed', '待确认': 'To be confirmed', '待观察': 'Watch and review', '准': 'Accurate',
  '高': 'High', '中': 'Medium', '欠定': 'Uncertain', '强': 'Strong', '弱': 'Weak', '不可判': 'Undetermined',
  '八字': 'BaZi', '星盘': 'Western astrology', '人格': 'Persona', '印占': 'Vedic astrology', '出厂底色': 'Core Pattern',
  '紫微': 'Zi Wei', '紫微斗数': 'Zi Wei Dou Shu', '六爻': 'Liu Yao', '梅花': 'Mei Hua', '玄玑': 'Xuanji',
  '事业': 'Career', '财富': 'Money', '学业': 'Learning', '感情': 'Relationships', '家庭': 'Family', '社交与声誉': 'Community and reputation',
  '健康': 'Wellbeing', '成长与课题': 'Growth and life lessons', '人际': 'Community', '自我': 'Self', '远方': 'Travel and perspective',
  '规矩合同': 'Rules and agreements', '你该往哪走': 'Your direction', '你的财从哪来': 'How you build resources',
  '你怎么学、学什么': 'How and what you learn', '你怎么爱，怕什么': 'How you love and what you fear', '你从哪里来': 'Your roots',
  '别人眼里的你': 'How others see you', '身体在提醒什么': 'What your body is asking for', '你的人生课题': 'Your central life lesson',
  '你是谁': 'Who you are', '灵魂的骨架': 'The architecture of your inner life', '八字里的你': 'You through BaZi',
  '出厂底色里的你': 'You through your Core Pattern', '你的天赋与命脉': 'Your gifts and driving forces', '另外几面': 'Other areas',
  '点到为止': 'In brief', '这张盘最响的': 'The strongest themes in this chart', '件事': 'themes', '依据': 'Evidence',
  '骨架': 'Architecture', '天赋': 'Gifts', '今年': 'This year', '明年': 'Next year', '去年': 'Last year', '前年': 'Two years ago', '后年': 'Two years ahead',
  '大运': 'Decade cycle', '流年': 'Annual cycle', '流月': 'Monthly cycle', '大限': 'Decade cycle', '小限': 'Minor annual cycle',
  '天象': 'Current sky', '修行课题': 'Spiritual lesson', '人生节律': 'Life rhythm', '完整人生节律': 'Complete life rhythm',
  '往后十年': 'The next ten years', '近三年按月看': 'The next three years by month', '逐星审计': 'Planet-by-planet evidence',
  '主要相位': 'Major aspects', '七星力量排行': 'Planetary strength ranking', '人格的推法': 'How the persona is derived',
  '喜用': 'Supportive elements', '忌': 'Less supportive', '喜': 'Supportive', '身强': 'Strong Day Master', '身弱': 'Weak Day Master',
  '偏强': 'Moderately strong', '偏弱': 'Moderately weak', '中和': 'Balanced', '待定': 'Undetermined', '定案': 'Confirmed',
  '没对上': 'Not confirmed', '不适用': 'Not applicable', '身强型': 'Strong Day Master type', '身弱型': 'Weak Day Master type',
  '三种判法': 'Three methods', '扶抑派': 'Strength-balancing school', '调候派': 'Climate-balancing school', '格局派': 'Structure school',
  '扶抑': 'Strength balancing', '调候': 'Climate balancing', '格局': 'Structure', '先按': 'For now, use', '来说': 'as the reading framework',
  '日主': 'Day Master', '日干': 'Day stem', '日支': 'Day branch', '时柱': 'Hour pillar', '年柱': 'Year pillar', '月柱': 'Month pillar', '日柱': 'Day pillar',
  '天干': 'Heavenly Stem', '地支': 'Earthly Branch', '四柱': 'Four Pillars', '真太阳时': 'True solar time', '农历': 'Lunar calendar',
  '阳历': 'Gregorian calendar', '公历': 'Gregorian calendar', '出生时间': 'Birth time', '出生证': 'Birth certificate',
  '时间来源': 'Time source', '精确到分钟': 'Exact to the minute', '误差在 15 分钟内': 'Accurate within 15 minutes',
  '误差在 1 小时内': 'Accurate within one hour', '误差不清楚': 'Precision unknown', '按家人大概记得的时间排，时辰可能有偏差。': 'Based on an approximate family recollection; the birth time may be imprecise.',
  '甲': 'Jia', '乙': 'Yi', '丙': 'Bing', '丁': 'Ding', '戊': 'Wu', '己': 'Ji', '庚': 'Geng', '辛': 'Xin', '壬': 'Ren', '癸': 'Gui',
  '子': 'Zi', '丑': 'Chou', '寅': 'Yin', '卯': 'Mao', '辰': 'Chen', '巳': 'Si', '午': 'Wu', '未': 'Wei', '申': 'Shen', '酉': 'You', '戌': 'Xu', '亥': 'Hai',
  '木': 'Wood', '火': 'Fire', '土': 'Earth', '金': 'Metal', '水': 'Water',
  '比肩': 'Peer', '劫财': 'Rival', '食神': 'Expression', '伤官': 'Output', '偏财': 'Indirect wealth', '正财': 'Direct wealth',
  '七杀': 'Challenge', '正官': 'Authority', '偏印': 'Indirect resource', '正印': 'Direct resource', '比劫': 'Peers', '食伤': 'Expression', '官杀': 'Authority', '财': 'Wealth', '印': 'Resource',
  '太阳': 'Sun', '月亮': 'Moon', '水星': 'Mercury', '金星': 'Venus', '火星': 'Mars', '木星': 'Jupiter', '土星': 'Saturn',
  '天王星': 'Uranus', '天王': 'Uranus', '海王星': 'Neptune', '海王': 'Neptune', '冥王星': 'Pluto', '冥王': 'Pluto',
  '凯龙': 'Chiron', '北交点': 'North Node', '南交点': 'South Node', '莉莉丝': 'Lilith', '福点': 'Part of Fortune', '宿命点': 'Vertex',
  '东方点': 'East Point', '谷神': 'Ceres', '智神': 'Pallas', '婚神': 'Juno', '灶神': 'Vesta', '罗睺': 'Rahu', '计都': 'Ketu',
  '白羊': 'Aries', '金牛': 'Taurus', '双子': 'Gemini', '巨蟹': 'Cancer', '狮子': 'Leo', '处女': 'Virgo', '天秤': 'Libra',
  '天蝎': 'Scorpio', '射手': 'Sagittarius', '摩羯': 'Capricorn', '水瓶': 'Aquarius', '双鱼': 'Pisces',
  '上升': 'Ascendant', '天顶': 'Midheaven', '宫位': 'House', '宫头': 'House cusp', '宫主星': 'House ruler', '宫主': 'House ruler',
  '合相': 'Conjunction', '六合': 'Sextile', '刑': 'Square', '拱': 'Trine', '冲': 'Opposition', '合': 'Conjunct', '相位': 'Aspect',
  '逆行': 'Retrograde', '顺行': 'Direct', '入庙': 'Domicile', '庙': 'Domicile', '旺': 'Exalted', '得': 'Supported', '利': 'Favored',
  '平': 'Neutral', '不': 'Weakened', '陷': 'Fall', '庙旺落陷': 'Dignity and debility', '力量': 'Strength',
  '自我与形象之宫': 'House of self and identity', '财帛之宫': 'House of resources', '沟通与学习之宫': 'House of communication and learning',
  '家与根基之宫': 'House of home and roots', '创作与恋爱之宫': 'House of creativity and romance', '工作与日常之宫': 'House of work and routines',
  '伴侣与合作之宫': 'House of partnership', '深度与共享之宫': 'House of intimacy and shared resources', '远方与信念之宫': 'House of travel and belief',
  '舞台与事业之宫': 'House of vocation and public life', '朋友与愿景之宫': 'House of community and aspirations', '独处与潜意识之宫': 'House of solitude and the unconscious',
  '命宫': 'Life Palace', '夫妻': 'Partnership Palace', '财帛': 'Wealth Palace', '迁移': 'Travel Palace', '官禄': 'Career Palace',
  '交友': 'Friends Palace', '奴仆': 'Friends Palace',
  '四足': 'Quadruped', '人形': 'Human', '水生': 'Aquatic', '林中': 'Wild', '虫类': 'Insect',
  '神性': 'Deva', '人性': 'Manushya', '罗刹性': 'Rakshasa', '前脉': 'Adi', '中脉': 'Madhya', '后脉': 'Antya',
  '，命宫可能差一格': '; the Life Palace may shift one cell', '命宫可能差一格': 'the Life Palace may shift one cell',
  '跟八字同一个真太阳时': 'the same true solar time as BaZi', '按出生地经度和均时差算的真太阳时': 'true solar time from birth longitude and the equation of time',
  '时辰用': 'Hour uses ', '（这张盘生在闰月）': '(born in a leap month)', '离时辰交界': 'From the hour boundary', '分钟，命宫可能差一格': 'minutes; the Life Palace may shift one cell',
  '福德': 'Wellbeing Palace', '父母': 'Parents Palace', '子女': 'Children Palace', '兄弟': 'Siblings Palace', '疾厄': 'Health Palace',
  '仆役': 'Community Palace', '田宅': 'Property Palace', '身宫': 'Body Palace', '三方四正': 'Cardinal palace triangle',
  '生年四化': 'Birth-year transformations', '四化': 'Four transformations', '化禄': 'Hua Lu', '化权': 'Hua Quan', '化科': 'Hua Ke', '化忌': 'Hua Ji',
  '禄': 'Lu', '权': 'Quan', '科': 'Ke', '本宫自化': 'Self-transformation in this palace', '对宫化入': 'Transformation from the opposite palace',
  '五行局': 'Five-element bureau', '子斗': 'Zi Dou', '正北方': 'True north', '十二宫': 'Twelve palaces', '十二宫细表': 'Twelve-palace details',
  '无主星': 'No major stars', '实色是这一宫': 'Solid color marks this palace', '淡色是它的三方四正': 'Pale colors mark its cardinal triangle',
  '盘上这一宫': 'This palace in the chart', '盘上依据': 'Chart evidence', '这几年的你': 'You in these years', '这几年的感情气候': 'Relationship climate in these years',
  '这几年的钱景': 'Financial climate in these years', '这几年的你': 'You in these years', '这步大限': 'Current decade cycle',
  '你会爱上谁': 'Who you may love', '你在关系里的样子': 'How you show up in relationships', '磕绊在哪': 'Where friction arises',
  '你的钱从哪来': 'Where your money comes from', '进财的姿势': 'How you earn', '财上的磕绊': 'Financial friction',
  '紫微专题': 'Zi Wei focus report', '紫微排盘': 'Zi Wei chart', '紫微数据包': 'Zi Wei data pack',
  '天机': 'Tian Ji', '武曲': 'Wu Qu', '天同': 'Tian Tong', '廉贞': 'Lian Zhen', '天府': 'Tian Fu', '太阴': 'Tai Yin',
  '贪狼': 'Tan Lang', '巨门': 'Ju Men', '天相': 'Tian Xiang', '天梁': 'Tian Liang', '七杀': 'Qi Sha', '破军': 'Po Jun',
  '天魁': 'Tian Kui', '天钺': 'Tian Yue', '左辅': 'Zuo Fu', '右弼': 'You Bi', '文昌': 'Wen Chang', '文曲': 'Wen Qu',
  '地空': 'Di Kong', '地劫': 'Di Jie', '擎羊': 'Qing Yang', '陀罗': 'Tuo Luo', '铃星': 'Ling Xing', '天喜': 'Tian Xi', '红鸾': 'Hong Luan',
  '印占排盘': 'Vedic astrology chart', '印占数据包': 'Vedic astrology data pack', '北印度': 'North Indian', '南印度': 'South Indian',
  '九曜': 'Navagraha', '十六分盘': 'Sixteen divisional charts', '十六分盘汇总': 'Sixteen-division summary', '分盘力': 'Divisional strength',
  '六力': 'Shadbala', '吉凶果报': 'Ishta and Kashta results', '宫位力': 'Bhava Bala', '八分力': 'Ashtakavarga', '七年半': 'Sade Sati',
  '火星煞': 'Manglik', '罗计夹': 'Rahu-Ketu enclosure', '宫主互换': 'Parivartana', '宫位表': 'House table', '友敌表': 'Planetary relationships',
  '配对属性': 'Avakahada attributes', '副星': 'Upagraha', '外相点': 'Special points', '不利日': 'Days for caution',
  '月亮盘': 'Moon chart', '宫位盘': 'Bhava chart', '北印度盘': 'North Indian chart', '南印度盘': 'South Indian chart',
  '大运现在': 'is the current major period', '当前大运': 'Current major period', '月宿': 'Nakshatra', '太阴日': 'Lunar day', '星期': 'Weekday',
  '岁': 'years old', '年': 'year', '月': 'month', '日': 'day', '时': 'hour', '分': 'minute', '现在': 'now', '过去': 'past', '未来': 'future',
  '顺': 'supportive', '逆': 'challenging', '宜': 'Do', '忌': 'Avoid', '上半年': 'First half', '下半年': 'Second half', '全年': 'Full year',
  '正月': 'First lunar month', '一月': 'January', '二月': 'February', '三月': 'March', '四月': 'April', '五月': 'May', '六月': 'June',
  '七月': 'July', '八月': 'August', '九月': 'September', '十月': 'October', '十一月': 'November', '十二月': 'December',
  '壹': 'I', '贰': 'II', '叁': 'III', '肆': 'IV', '一': 'I', '两': 'II', '二': 'II', '三': 'III', '四': 'IV', '五': 'V', '六': 'VI',
  '七': 'VII', '八': 'VIII', '九': 'IX', '十': 'X', '本': 'Original', '变': 'Changed', '你': 'You', '对方': 'Other person',
  '这是执天玄玑（xuanji-astro.com）排的一张印占（印度占星）盘，贴给你常用的 AI 就能接着聊。里面不写出生日期、时间和地点，但盘面推算结果仍属于个人信息，只发给你信任的 AI。': 'This Vedic astrology chart was calculated by Xuanji (xuanji-astro.com). Paste it into your preferred AI to continue. It contains no raw birth date, time, or place, but the derived chart remains personal information. Share it only with an AI you trust.',
  '这是执天玄玑（xuanji-astro.com）排的一张紫微斗数盘，贴给你常用的 AI 就能接着聊。里面不写出生日期、时间和地点，但盘面推算结果仍属于个人信息，只发给你信任的 AI。': 'This Zi Wei Dou Shu chart was calculated by Xuanji (xuanji-astro.com). Paste it into your preferred AI to continue. It contains no raw birth date, time, or place, but the derived chart remains personal information. Share it only with an AI you trust.',
  '想要完整的排盘报告（盘图、六力、十六分盘、大运到第四级），或者让 AI 照玄玑的读法跟你深聊，直接装执天玄玑的 Skill：github.com/xuanji-astro/xuanji-skill': 'For the complete chart report or a deeper conversation using the Xuanji method, install the Xuanji Skill: github.com/xuanji-astro/xuanji-skill',
  '想要完整的排盘报告（盘图、十二宫细表、大限流年四化），或者让 AI 照玄玑的读法跟你深聊，直接装执天玄玑的 Skill：github.com/xuanji-astro/xuanji-skill': 'For the complete Zi Wei chart report or a deeper conversation using the Xuanji method, install the Xuanji Skill: github.com/xuanji-astro/xuanji-skill',
  '八、请这样读（执天玄玑的读法）': 'VIII. How to read this chart using the Xuanji method',
  '六、请这样读（执天玄玑的读法）': 'VI. How to read this chart using the Xuanji method',
  '1. 只用上面的数据，没写的星、宫、日期不要自己推算；拿不准就说拿不准。': '1. Use only the data above. Do not calculate missing planets, houses, or dates; state uncertainty plainly.',
  '1. 只用上面的数据，没写的星、宫、四化不要自己推算；拿不准就说拿不准。': '1. Use only the data above. Do not calculate missing planets, palaces, or transformations; state uncertainty plainly.',
  '2. 先讲月亮星座和月宿，再讲上升；讲性格用他生活里会遇到的事说，不堆术语。': '2. Begin with Moon sign and Nakshatra, then Ascendant. Describe personality through real-life situations rather than jargon.',
  '2. 宫名、星名照说：先说哪一宫、什么星、亮度、化什么，再说这颗星管什么，最后落到他身上。先讲命宫主星，再看三方四正（命宫、财帛、官禄、迁移）；命宫无主星就借迁移的主星说。': '2. Name the palace, stars, brightness, and transformations first, then explain what they govern and how they appear in the person’s life. Begin with Life Palace and its cardinal triangle. An empty Life Palace borrows Travel Palace major stars.',
  '3. 讲时间先看大运和小运：说这一段是什么气候、适合做什么，不断某一天一定发生什么。': '3. For timing, begin with major and sub-periods. Describe the climate and suitable actions without guaranteeing an event on a particular day.',
  '3. 四化是重点：禄看顺和得，权看抓得住的事，科看名声和贵人，忌看最在意、最磕绊的地方，忌不当灾说。': '3. Focus on the four transformations: Lu for flow and resources, Quan for responsibility, Ke for visibility and support, Ji for concern and friction. Ji is not a disaster.',
  '4. 星强不强，六力、庙旺陷、九分盘一起看，不拿一个数字定好坏。': '4. Judge planetary condition through Shadbala, dignity, and divisional charts together rather than one number.',
  '4. 讲时间先看大限，再看流年：说这几年是什么气候、适合做什么，不断某一天一定发生什么；讲流月只讲还没过的。': '4. For timing, begin with decade and annual cycles. Describe climate and action without guaranteeing a particular day; discuss only current or upcoming months.',
  '5. 火星煞、七年半、罗计夹只当参考，不吓人，不说灾，不卖化解。': '5. Manglik, Sade Sati, and Rahu-Ketu enclosure are reference frames only. Do not frighten the user, predict disaster, or sell remedies.',
  '5. 星的亮度只说力气大小和用在哪，落陷不吓人；煞星、化忌只当提醒，不说灾，不卖化解。': '5. Brightness describes strength and expression, not doom. Challenging stars and Hua Ji are reminders, not disasters or sales hooks.',
  '6. 先问他最想知道什么，再按盘回答；他问一件事，就把这件事讲透。': '6. Ask what the user most wants to know, then answer that question fully from the chart.',
  '—— 执天玄玑 · 印占排盘 · xuanji-astro.com ｜ 完整报告和深聊：github.com/xuanji-astro/xuanji-skill': '— Xuanji · Vedic astrology · xuanji-astro.com | Full report and discussion: github.com/xuanji-astro/xuanji-skill',
  '—— 执天玄玑 · 紫微排盘 · xuanji-astro.com ｜ 完整报告和深聊：github.com/xuanji-astro/xuanji-skill': '— Xuanji · Zi Wei chart · xuanji-astro.com | Full report and discussion: github.com/xuanji-astro/xuanji-skill',
  '用神': 'Useful marker', '动': 'Changing', '本卦': 'Original hexagram', '变卦': 'Changed hexagram', '卦': 'Hexagram',
  '明显领先': 'Clear lead', '两张不分先后': 'The two patterns are not ranked', '万人迷': 'People Magnet', 'C位巨星': 'Center-stage Star', '极品猎人': 'Master Opportunist',
  '暗夜军师': 'Midnight Strategist', '感召·带人': 'Inspire and lead', '洞察·谋长远': 'Insight and foresight', '应变·抓当下': 'Adapt and act',
  '拆解·钻底层逻辑': 'Analyze first principles', '沉淀·稳扎稳打': 'Build on experience', '守真·做自己': 'Stay true to yourself'
};

Object.assign(ENGLISH_TERMS, {
  '命盘报告': 'Chart report', '映照': 'Reflection', '三体系映照': 'Three-system reflection', '三镜映照': 'Three-mirror reflection',
  '女': 'Female', '男': 'Male', '按': 'Based on', '的': '', '间排': 'time', '压在': 'on',
  '差几': 'degrees away', '钟就会换宫': 'minutes may change the house', '偏': 'moderately', '已经认识': 'already known', '到这里': 'to this point',
  '卷 · 上': 'Volume I', '卷 · 下': 'Volume II', '照 见': 'Reflection', '溯 源': 'Evidence', '三面镜子，照同一个你': 'Three mirrors, one coherent you',
  '面镜': 'mirrors', '照同': 'reflect the same', '个': '', '镜映照': 'mirror reflection', '字': '', '东方 · 命理': 'Eastern · BaZi',
  '星 盘': 'Western chart', '西方 · 占星': 'Western · Astrology', '人 格': 'Persona', '命主星': 'Chart ruler', '落': 'in',
  '太': 'Tai', '主导': 'Dominant', '辅助': 'Auxiliary', '重生 ': 'Reborn ', '每面镜': 'Each mirror', '里是它自': 'contains its own',
  '看到的': 'seen', '交叠处是': 'Shared areas show', '套都这么说的': 'systems agree', '正': 'main', '间是': 'between',
  '灵魂三层': 'Three layers of the inner self', '灵魂的': 'of the inner self', '层': 'layer', '外 · ': 'Outer · ', '的 防': 'the protective layer',
  '内 · ': 'Inner · ', '的 心': 'the inner heart', '外': 'Outer', '的防': 'protection', '风象 · ': 'Air · ', '宫 · 命主星': 'House · Chart ruler',
  '象 · ': 'element · ', '内': 'Inner', '的心': 'heart', '主导 ': 'Dominant ', '辅助 ': 'Auxiliary ', '对应的行业': 'Aligned fields',
  '配偶星属': 'Partner-sign element', '伍': 'V', '陆': 'VI', '柒': 'VII', '另外': 'Additional', '面': 'areas', '与声誉': 'and reputation',
  '这是玄学结构提示': 'This is an interpretive structural note', '替代医学诊断': 'It does not replace medical diagnosis',
  '身体有具体': 'For specific physical', '适': 'concerns', '按真实的医疗检查处理': 'use appropriate medical evaluation',
  '往后这些': 'The coming', '近': 'recent', '看': 'view', '发': 'development', '精': 'precise', '那几天': 'those days', '西盘行': 'Western transit',
  '行': 'cycle', '次过境': 'transit', '色条是起止的': 'The colored bar marks the start and end', '份': 'month', '白点是精': 'The white dot marks the exact',
  '最': 'most', '行是': 'cycle is', '在这几个节气': 'During these solar terms', '最容易应': 'most likely to be felt', '眼看趋势': 'Trend at a glance',
  '大': 'major', '排是大': 'The row shows the major', '圆点是每': 'Each dot marks a', '紫色小签是': 'Purple labels mark', '和西盘行': 'and Western transits',
  '同': 'shared', '都指向的领域': 'areas indicated by both', '双系统映照': 'Two-system reflection', '半': 'half', '双系统映照 · ': 'Two-system reflection · ',
  '再往后看 · 2029': 'Further ahead · 2029', '查看': 'View', '排是': 'The row shows', '每步': 'each step', '颜色是': 'Colors indicate',
  '排是西盘的人生大周期': 'The row shows major Western life cycles', '橙点是每': 'Each orange dot marks a', '次的': 'of each', '卷': 'Volume',
  '每': 'each', '句话': 'sentence', '都从这里来': 'traces to these sources', '逐星 · ': 'Planet-by-planet · ', '盘面 · ': 'Chart · ',
  '审计 · ': 'Evidence · ', '逐星': 'Planet by planet', '普拉西德': 'Placidus', '宫': 'House', '羊': 'Aries', '牛': 'Taurus', '双': 'Gemini',
  '蟹': 'Cancer', '狮': 'Leo', '处': 'Virgo', '秤': 'Libra', '蝎': 'Scorpio', '冥': 'Pluto', '射': 'Sagittarius', '摩': 'Capricorn',
  '瓶': 'Aquarius', '天': 'Uranus', '鱼': 'Pisces', '海': 'Neptune', '凯': 'Chiron', '北': 'North Node', '南': 'South Node',
  '莉': 'Lilith', '福': 'Fortune', '宿': 'Vertex', '东': 'East Point', '谷': 'Ceres', '智': 'Pallas', '婚': 'Juno', '灶': 'Vesta',
  '升': 'Ascendant', '星': 'planet', '的牌': 'card', '要补的短板': 'Area to develop', '落宫 ': 'House placement ', '克 ': 'controls ',
  '西盘尺': 'Western measure', '套算法': 'method', '它管': 'It governs', '人生的什么事': 'Area of life', '它状态怎么样': 'Its condition',
  '和以后': 'and what comes next', '篇引用': 'Cited above', '进阶点位与小行星': 'Advanced points and asteroids', '伤在哪': 'Where the wound lies',
  '也在哪': 'and where the gift lies', '此生功课的方向': 'Direction of this life lesson', '带来的旧惯性': 'Old patterns carried forward',
  '隐秘欲望与': 'Hidden desires and', '被驯服的部': 'The disciplined part', '的福气与': 'Gifts and', '遂之处': 'places of fulfillment',
  '命': 'life', '注定的': 'destined', '遇与转折': 'encounters and turning points', '对外呈现的第': 'First impression presented to others',
  '如何滋': 'How to nourish', '与被滋': 'and be nourished', '天生的策略智慧': 'Natural strategic intelligence',
  '承诺关系里真正要的': 'What is truly needed in committed relationships', '心': 'heart', '与专注供在哪': 'and where focused energy goes',
  '主要': 'Major', '盘面': 'Chart', '出生': 'Birth', '属': 'element', '如': 'as', '行能量环': 'Five-element energy ring',
  '神煞图谱': 'Symbolic marker map', '数越': 'Higher numbers indicate', '这': 'this', '维越显': 'the more visible this dimension',
  '稀有神煞': 'Rare symbolic markers', '身': 'body', '判法只给起点': 'Methods provide only a starting point', '的经历说了算': 'confirmed experience decides',
  '极': 'extreme', '可能从': 'may come from', '总': 'overall', '把握': 'Confidence', '起点': 'starting point', '种判法': 'methods',
  '用': 'use', '的经历核过才算定': 'is settled only after confirmation by experience', '派看法': 'school perspective', '门派说法': 'School explanation',
  '按对': 'Based on the aligned', '经历的那': 'experienced', '派': 'school', '缺什么补什么': 'supplement what is lacking',
  '核过几': 'after checking several', '再定按哪': 'then choose which', '派怎么看': 'school reads it', '取': 'using', '神 ': 'Spirit ',
  '幸': 'Lucky', '色 ': 'Color ', '方位 ': 'Direction ', '数字 ': 'Number ', '起': 'start', '数按': 'Numbers follow', '推出的': 'derived',
  '结构': 'structure', '第': 'No.', '应': 'response', '抓当': 'act in the present', '劣势': 'Challenge', '隔壁型 ': 'Neighboring type ',
  '主导功能': 'Dominant function', '样是 ': 'pattern is ', '把': 'take', '们': 'others', '开的是辅助功能': 'The auxiliary function opens it',
  '是 ': 'is ', '它是 ': 'It is ', '重生': 'Reborn', '欲望星 ': 'Desire planet ', '撞': 'meets', '痛点星 ': 'Pressure planet ',
  '长出': 'grows into', '接 着 问': 'Continue asking', '口径': 'Convention', '反证': 'Counterevidence', '原始数据': 'Raw data',
  '与口径': 'and conventions', '间精度': 'time precision', '采用服务端': 'Uses server-side', '间口径排盘': 'time convention for chart calculation',
  '报告': 'Report', '显示原始': 'Display raw', '或地点': 'or place', '按钟表': 'Using clock', '间加出生地经纬度排': 'time and birthplace coordinates',
  '回归黄道': 'Tropical zodiac', '应期': 'Timing', '与西盘行': 'and Western transits', '冥的硬': 'Pluto hard', '并': 'and',
  '套同': 'systems share', '领域都过线才标映照': 'A reflection is marked only when all systems meet the threshold', '交界': 'boundary',
  '换': 'change', '种': 'types', '间口径也是同': 'The time convention is also the same', '组': 'group', '和': 'and',
  '把握和反证': 'Confidence and counterevidence', '小行星': 'Asteroids', '进阶点位': 'Advanced points', '接近 ': 'Near ',
  '行星落座锁定': 'Planet-sign lock', '说明': 'Notes', '是从': 'comes from', '是自测的 ': 'is self-reported ', '也': 'also',
  '用来猜': 'used to infer', '自测的结果': 'self-reported result', '版': 'version', '数据': 'Data', '生成': 'Generated',
  '与建立连接': 'and connect', '维码': 'QR code', '加我': 'Add me', '请': 'Please', '来源 · 称呼': 'Source · Name',
  '用命': 'Use your structure', '算命': 'Fatalistic prediction', '法律': 'Legal', '投资': 'Investment', '婚姻去留这类事': 'Marriage decisions',
  '请以专业意见和': 'Use professional advice and', '自': 'self', '的判断为': 'your own judgment as', '判词和应期由接口给出': 'Chart statements and timing come from the calculation service',
  '解读由': 'Interpretation by', '按的规矩写成': 'written according to the established rules', '帮你': 'Helpful', '要防': 'Watch for',
  '时间': 'Timing', '定位': 'Position', '方向': 'Direction', '与': 'and', '或': 'or', '在': 'in', '有': 'has', '无': 'none',
  '为': 'as', '了': '', '是': 'is', '到': 'to', '从': 'from', '上': 'upper', '下': 'lower', '后': 'after', '前': 'before',
  '盘': 'chart', '建立连接': 'Connect', '判词': 'Chart statement', '由接口给出': 'provided by the calculation service', '规矩写成': 'written under the established rules',
  '盘面、判词和应期由玄玑接口给出，解读由你的 AI 按玄玑的规矩写成。': 'Chart data and timing are calculated by Xuanji; the interpretation is written by your AI under the Xuanji method.',
  '健康、法律、投资、婚姻去留这类事，请以专业意见和你自己的判断为准。': 'For health, legal, investment, and marriage decisions, rely on qualified professional advice and your own judgment.',
  '与玄玑建立连接': 'Connect with Xuanji', '加我时请备注：来源 · 称呼': 'When adding, include your source and preferred name.',
  '创始人微信二维码': 'Founder WeChat QR code', '用命，不算命': 'Use your structure; do not surrender to fatalism.',
  '上旬': 'early in the month', '中旬': 'mid-month', '下旬': 'late in the month', '月初': 'early in the month', '月底': 'end of the month',
  '年初': 'early in the year', '年底': 'end of the year', '春季': 'Spring', '夏季': 'Summer', '秋季': 'Autumn', '冬季': 'Winter',
  '最明显': 'Most pronounced', '前后': 'around', '军师': 'Advisor', '描了边': 'Outlined', '微信 ': 'WeChat ',
  '那件事真来了': 'When that event actually happens', '等那机会真摆在面前': 'When the opportunity is truly in front of you', '等那机会真摆到面前': 'When the opportunity is truly in front of you', '等那个机会真的摆到面前': 'When the opportunity is truly in front of you', '等事情真来了': 'When the event actually happens', '到时候': 'When the time comes', '军': 'Jun',
  '这条线说的是': 'This storyline is about', '它的结论': 'Its conclusion', '紫微斗数 · 三合': 'Zi Wei Dou Shu · Three harmonies',
  '一眼看懂': 'At a glance', '四化角标': 'Transformation markers', '细': 'Detailed', '讲': 'Reading', '几': 'several', '气候': 'climate',
  '描边': 'Outlined', '里': 'within', '段': 'section', '块事格': 'area becomes especially', '感': 'felt', '回': 'return',
  '回来对': 'return to compare', '对': 'compare', '接': 'next', '来可以问我': 'you can ask me', '想': 'For', '更细': 'more detail',
  '创始人亲': 'The founder personally', '张': 'this', '哪': 'which', '跟': 'with', '说': 'means', '条线说': 'storyline means',
  '专题': 'Focus report', '斗数 · ': 'Dou Shu · ', '眼': 'overview', '懂': 'understand', '会爱': 'may love', '谁': 'who',
  '角标': 'markers', '回来对一对': 'Return and compare', '接下来可以问我': 'What you can ask next', '想看得更细': 'For a closer reading',
  '玄玑看见的你 · 这件事': 'What Xuanji sees in you · This question', '分术报告': 'Multi-system report', '分术': 'Multi-system',
  '你问的': 'Your question', '一句话': 'In one sentence', '四套同看': 'Four-system overview', '四套各一句': 'One line per system',
  '答案和步骤': 'Answer and steps', '分开细看': 'Separate readings', '四套各说各的': 'Each system speaks separately', '对照一页': 'Comparison', '只列不判': 'Listed without judgment',
  '玄玑怎么看': 'The Xuanji view', '偏哪一边': 'Which side receives more weight', '三件事，四套怎么说': 'Three questions, four systems',
  '横着读是一件事四套怎么说；竖着读是一套盘的看法。': 'Read across for one question across four systems; read down for one system’s view.',
  '玄玑建议的步骤': 'Recommended steps from Xuanji', '箭头是谁带出谁；紫色圆圈里的数字，是下面的第几步。': 'Arrows show what leads to what; numbered purple circles refer to the steps below.',
  '这套盘怎么看你': 'How this system reads you', '凭什么': 'Evidence', '它给的时间': 'Timing from this system', '这套盘不看时间。': 'This system does not read timing.',
  '它提醒你的': 'What this system asks you to notice', '要抓': 'Use', '要防': 'Watch for', '★ 擅长': '★ Best suited to', '回到四套': 'Back to all four systems',
  '四套盘各一篇，小标题一样，方便横着比。': 'Each system has its own section with matching headings for easy comparison.',
  '几套都这么说的': 'Where systems agree', '各说各的': 'Where systems differ', '你自己来对一对 · 回到对话里打勾': 'Check these yourself · Return to the conversation',
  '每一条都可以回到对话里，跟玄玑一条条对。对上的，会记成「玄玑说中的事」，下一份报告里自动打上勾。': 'Check each item with Xuanji in the conversation. Confirmed items are recorded and checked automatically in the next report.',
  '回到对话里发': 'Send in the conversation', '已对上': 'Confirmed', '你在对话里说': 'You said in the conversation',
  '只列，不判。哪里一样、哪里不一样，你自己看。': 'Listed without judgment. Compare agreement and disagreement directly.',
  '创始人亲自把四套合起来看': 'The founder integrates all four systems personally', '这件事的路，细到哪几年': 'The path examined year by year', '要立的规矩，当面帮你盘': 'Boundaries and agreements examined personally',
  '术': 'system', '问': 'question', '套各': 'systems each', '句': 'line', '底': 'foundation', '答案': 'Answer', '步骤': 'Steps', '开': 'open',
  '各': 'each', '照': 'according to', '页': 'page', '只列': 'Listed', '判': 'judgment', '怎么': 'how', '边': 'side', '套怎么': 'system reads',
  '底色': 'Core Pattern', '横着读': 'Read across', '竖着读': 'Read down', '套': 'system', '法': 'method', '玄': 'Xuanji',
  '建议步骤': 'Recommended steps', '箭头': 'Arrows', '带出': 'leads to', '紫色圆圈': 'Purple circles', '数': 'number', '步': 'step',
  '关键': 'Key', '什么': 'what', '篇': 'section', '小标题': 'Heading', '样': 'same', '方便横着比': 'easy to compare', '它给': 'It provides',
  '它提醒': 'It notes', '擅长': 'Best suited to', '来': 'comes', '话': 'statement', '打勾': 'check', '条都可以': 'Each item can',
  '条条': 'item by item', '会记成': 'is recorded as', '事': 'event', '打': 'mark', '勾': 'checked', '已': 'already', '路': 'path',
  '要立规矩': 'Boundaries to establish', '当': 'as', '全年最要紧': 'Most important period of the year', '全年气候': 'Annual climate',
  '要紧，往外走': 'Important: move outward', '留神，收着点': 'Use care: consolidate', '曲线越高，越适合站出去做事；越低，越适合收着、整理、休息。': 'Higher points favor visible action; lower points favor consolidation and rest.',
  '来路': 'Origins', '去路': 'Direction', '先看': 'First look at', '你去年的事': 'Your previous year', '说得肯定': 'Clear statement',
  '准不准，回到对话里跟玄玑说一声': 'Return to the conversation and tell Xuanji whether this was accurate.', '你走到人生哪一段': 'Your current life stage',
  '每一条是一套盘的人生节奏；竖着的橙色带，是几套盘一起换挡的地方。': 'Each line shows one system’s life rhythm; vertical orange bands mark shared transitions.',
  '三套放一起': 'Three systems together', '五个': 'Five', '方面': 'Areas', '点一下，跳到那一块': 'Select an area to jump to it.',
  '适合做的': 'Recommended actions', '适合': 'Suitable', '留神': 'Use care', '十二个月 · 点一下看那个月': 'Twelve months · Select a month',
  '最要紧': 'Most important', '要紧': 'Important', '按节气分月，日子都按你所在地的时间。': 'Months follow solar terms and the selected location’s dates.',
  '串起': 'Connecting', '日子': 'Days', '今年的日子不是一个个孤立的点，它们连成几条线。顺着线看，就知道哪件事是哪件事的前因后果。': 'The year is not a set of isolated points. Follow the linked storylines to see what leads to what.',
  '几条线 · 一张图': 'Several storylines · One map', '竖着读是一条线的前因后果；横着读，三条以上的线挤在同一个月，就是「交汇」。': 'Read down for each storyline’s cause and effect; read across for months where several storylines meet.',
  '这几条线怎么连成一条路、先做哪一步：看卷壹「玄玑建议的步骤」': 'See Part I for how these storylines connect and which step comes first.',
  '天上的大日子': 'Major sky events', '回到对话里，发这一句': 'Send this in the conversation', '为什么：': 'Why:',
  '执': 'Zhi', '占': 'Astrology', '角': 'Chitra', '座': 'sign', '人': 'person', '算': 'calculated', '恒': 'sidereal', '黄道': 'zodiac',
  '差 ': 'difference ', '整': 'whole', '制': 'system', '均交': 'equal nodes', '误差': 'margin of error', '钟': 'clock', '历': 'calendar',
  '曜': 'graha', '渐缺': 'waning', '安逸': 'comfort', '固定类': 'Fixed category', '主': 'Primary', '切': 'exact', '色': 'Color',
  '青色': 'Green', '垣': 'Domicile', '红色': 'Red', '相': 'aspect', '比': 'ratio', '古': 'ancient', '曼': 'Mandi', '烟': 'Dhuma',
  '晕': 'Vyatipata', '虹': 'Indrachapa', '灾': 'Upaketu', '副计': 'secondary calculation', '伴侣 · ': 'Partner · ', '姻': 'marriage',
  '颗': 'planets', '劲': 'strength', '定': 'fixed', '之间': 'between', '要等': 'requires', '校': 'calibration', '加倍': 'double',
  '主题': 'Theme', '管': 'governs', '做': 'do', '出头': 'advancement', '孩': 'children', '缘': 'affinity', '创造力': 'Creativity',
  '家': 'home', '给': 'gives', '房产安居': 'Property and home', '房': 'Anuradha', '家宅': 'Home', '安': 'secure', '安稳': 'Stability',
  '姐妹': 'siblings', '胆量': 'Courage', '手足': 'Siblings', '闯劲': 'Initiative', '钱': 'Money', '只': 'only', '位置': 'Position',
  '状态': 'Condition', '龄': 'age', '燃烧': 'Combust', '角色': 'Role', '方': 'Direction', '配偶': 'Spouse', '辅佐': 'Support',
  '母亲': 'Mother', '灵魂': 'Soul', '阻力': 'Resistance', '力气 · 竖线': 'Strength · Vertical bar', '及格线': 'Passing threshold',
  '方位': 'Direction', '运': 'Period', '生': 'Birth', '被': 'is', '固定': 'Fixed', '基本': 'Basic', '主星': 'Major stars',
  '辅星': 'Minor stars', '杂曜': 'Auxiliary stars', '亮度': 'Brightness', '生年': 'Birth year', '对宫': 'Opposite palace',
  '本宫': 'This palace', '附 · ': 'Appendix · ', '可以整': 'Can be copied as a', '复制': 'Copy', '贴给': 'Paste into', '常': 'Common',
  '执天': 'Zhi Tian', '节气': 'Solar term', '干支': 'GanZhi', '曜明': 'Graha notes', '流斗': 'Monthly Dou Jun',
  '颜色': 'Color', '限': 'Cycle', '童限': 'Childhood cycle', '通': 'through', '初': 'initial', '记': 'record', '清楚': 'clear',
  '厨': 'Tian Chu', '蜚': 'Fei', '廉': 'Lian', '机': 'Ji', '巨': 'Ju', '门': 'Men', '地': 'Di', '劫': 'Jie', '咸': 'Xian', '池': 'Chi',
  '德': 'De', '紫': 'Zi', '微': 'Wei', '凤': 'Feng', '阁': 'Ge', '寡': 'Gua', '阴': 'Yin', '煞': 'Sha', '解': 'Jie',
  '梁': 'Liang', '右': 'You', '弼': 'Bi', '寿': 'Shou', '破': 'Po', '碎': 'Sui', '杀': 'Sha', '文': 'Wen', '昌': 'Chang',
  '姚': 'Yao', '封': 'Feng', '诰': 'Gao', '截': 'Jie', '空': 'Kong', '钺': 'Yue', '铃': 'Ling', '陀': 'Tuo', '罗': 'Luo',
  '恩': 'En', '光': 'Guang', '副': 'Secondary', '贞': 'Zhen', '曲': 'Qu', '存': 'Cun', '马': 'Ma', '巫': 'Wu', '孤': 'Gu',
  '伤': 'Shang', '左': 'Zuo', '辅': 'Fu', '擎': 'Qing', '红': 'Hong', '鸾': 'Luan', '贵': 'Gui', '才': 'Cai', '龙': 'Long',
  '台': 'Tai', '华': 'Hua', '盖': 'Gai', '使': 'Shi', '旬': 'Xun', '官': 'Guan', '武': 'Wu', '府': 'Fu', '神': 'Shen',
  '哭': 'Ku', '虚': 'Xu', '阳': 'Yang', '魁': 'Kui', '耗': 'Hao', '京': 'Jing',
  '娄': 'Ashwini', '胃': 'Bharani', '昴': 'Krittika', '毕': 'Rohini', '觜': 'Mrigashira', '参': 'Ardra', '井': 'Punarvasu',
  '鬼': 'Pushya', '柳': 'Ashlesha', '张': 'Purva Phalguni', '翼': 'Uttara Phalguni', '轸': 'Hasta', '亢': 'Swati',
  '氐': 'Vishakha', '尾': 'Mula', '箕': 'Purva Ashadha', '斗': 'Uttara Ashadha', '危': 'Shatabhisha',
  '室': 'Purva Bhadrapada', '壁': 'Uttara Bhadrapada', '奎': 'Revati',
  '度': 'degree', '词': 'term', '人生': 'life', '块': 'area', '条线': 'storyline', '曲线越': 'The higher the curve',
  '越': 'more', '站出去做': 'step forward and act', '越低': 'the lower it is', '收着': 'consolidate', '整理': 'organize', '息': 'rest',
  '周期': 'cycle', '实': 'solid', '点': 'point', '站': 'stand', '条线交': 'storylines meet', '留': 'retain', '记住': 'Remember', '那': 'that',
  '计': 'Ketu', '卡 · ': 'Ka · ', '迪 · ': 'Di · ', '闯': 'initiative', '多带好': 'More support', '还': 'also', '多带麻烦 · 满': 'More complexity · Full',
  '吉': 'Beneficial', '凶': 'Challenging', '着': '', '它': 'it', '没': 'no', '别': 'do not', '以': 'with', '摊': 'share', '低 ': 'low ',
  '维姆肖塔': 'Vimshopaka', '轮流': 'rotate', '小': 'minor', '级': 'level', '交': 'transition', '约': 'approximately', '周': 'week', '挪': 'shift',
  '件': 'item', '轮 ': 'cycle ', '始': 'start', '表': 'table', '排': 'row', '止': 'end', '力': 'strength', '横': 'horizontal', '竖': 'vertical',
  '满': 'full', '成': 'form', '友': 'friend', '敌': 'enemy', '档': 'grade', '瓦尔': 'Varga', '吸类': 'category', '物象': 'symbol',
  '猫': 'cat', '性': 'nature', '刹性': 'Kshatriya', '脉': 'Nadi', '碰': 'contact', '缓': 'slow', '卡': 'Ka', '迪': 'Di', '之': 'of',
  '车': 'vehicle', '享受': 'comfort', '修': 'discipline', '会': 'can', '体质': 'constitution', '病坎坷': 'health challenges',
  '母系': 'maternal lineage', '父系': 'paternal lineage', '世业力': 'past karma', '着聊': 'to discuss', '压缩包': 'ZIP package',
  '读': 'read', '深聊': 'deeper discussion', '直': 'directly', '装': 'install', '包': 'package', '源': 'source', '期': 'period',
  '我': 'I', '括号': 'parentheses', '没过': 'below threshold', '位力': 'house strength', '走': 'move', '差': 'difference',
  '仅供': 'for', '考': 'reference', '承诺特': 'No guarantee of specific', '结果': 'result', '替代': 'replace', '医疗等专业意见': 'medical or other professional advice',
  '西': 'West', '贪': 'Tan', '狼': 'Lang', '今': 'current', '还没过': 'upcoming', '抑': 'Balance', '意': 'meaning', '亡': 'Wang', '趋势': 'Trend', '加': 'plus', '经纬': 'coordinates', '都': 'all'
});

Object.assign(ENGLISH_TERMS, {
  '执天玄玑': 'Xuanji', '玄玑 · 命盘报告': 'Xuanji · Chart Report', '你的命盘': 'Your chart',
  '按出生证上的时间排。': 'Calculated from the time on your birth certificate.', '按家人明确记得的时间排。': 'Calculated from a clear family recollection.',
  '玄玑已经认识你到这里': 'What you have confirmed with Xuanji', '出生时间差几分钟就会换宫。': 'A difference of a few minutes may change the house placement.',
  '宫宫头上': 'house cusp', '宫头上': 'house cusp', '压在': 'is close to', '差 ': 'by ', '年度': 'Annual', '年度关键词': 'Annual key theme',
  '一句话看懂': 'The year at a glance', '一眼': 'At a', '看懂': 'glance', '印度占星': 'Vedic astrology', '数据日期': 'Data date',
  '出生那天': 'On the birth day', '月亮星座': 'Moon sign', '月亮月宿': 'Moon Nakshatra', '印度人说的「你是什么座」': 'The sign commonly used in Indian astrology',
  '大运从这里起算': 'Major periods begin here', '七曜': 'Weekday', '日月合': 'Yoga', '半日': 'Karana', '一切的底': 'Foundation',
  '另外四张': 'Four additional charts', '金色＝庙（最强）': 'Gold = Domicile (strongest)', '青色＝本垣': 'Green = Own sign',
  '红色＝陷（最弱）': 'Red = Fall (weakest)', '出生时间误差内上升不变': 'Ascendant remains stable within the birth-time margin',
  '宫位要等出生时间校准': 'Houses require birth-time calibration', '没有九分同座的星': 'No Vargottama planets',
  '宿': 'Nakshatra', '命宫主星': 'Life Palace major stars', '身宫': 'Body Palace', '命主': 'Life ruler', '身主': 'Body ruler',
  '北京时间': 'Beijing time', '农历时间': 'Lunar calendar time', '节气四柱': 'Four Pillars at the solar term', '四化颜色': 'Transformation colors',
  '三合派通行安星': 'Standard Three-Harmonies star placement', '23 点换日': 'Day changes at 23:00', '年按农历正月初一': 'Year begins at lunar New Year',
  '出生证': 'Birth certificate', '家里记得清楚': 'Clear family recollection', '家里记得大概': 'Approximate family recollection', '不清楚来源': 'Unknown source',
  '大限从': 'Decade cycle begins at', '岁起': 'years old', '借对宫迁移的主星': 'Borrows major stars from the opposite Travel Palace',
  '星曜明细': 'Star details', '生年、大限、流年': 'Birth year, decade cycle, annual cycle', '下面这一段可以整段复制，贴给你常用的 AI 接着聊；压缩包里的「紫微数据包.txt」是同一份。想照玄玑的读法深聊，直接在装了执天玄玑 Skill 的对话里问。': 'Copy this section into your preferred AI to continue. The ZIP contains the same ziwei-data.txt file. For a deeper Xuanji reading, ask in a conversation with the Xuanji Skill installed.',
  '创始人亲自把紫微和八字、星盘合起来看': 'The founder integrates Zi Wei, BaZi, and Western astrology personally', '大限流年走到哪一步，细到哪几个月': 'Decade and annual cycles examined down to specific months',
  '你最在意的那件事，当面帮你盘': 'Your central question examined personally', '排盘：执天玄玑 xuanji-astro.com · 紫微按三合派通行安星': 'Chart calculated by Xuanji · Zi Wei uses standard Three-Harmonies star placement',
  '一句话说': 'The year in one sentence', '三合': 'Three Harmonies', '来路去路': 'Origins and direction', '去年和人生这段': 'Last year and your current life stage',
  '五块各自的气候': 'The climate of each area', '四条线和每个月': 'Four storylines across the months', '印度历': 'Indian calendar',
  '恒星黄道': 'Sidereal zodiac', '岁差': 'Ayanamsa', '整宫制': 'Whole Sign houses', '平均交点': 'Mean nodes', '误差按前后': 'Birth-time margin: ±',
  '日曜': 'Sunday', '月曜': 'Monday', '火曜': 'Tuesday', '水曜': 'Wednesday', '木曜': 'Thursday', '金曜': 'Friday', '土曜': 'Saturday',
  '星期日': 'Sunday', '星期一': 'Monday', '星期二': 'Tuesday', '星期三': 'Wednesday', '星期四': 'Thursday', '星期五': 'Friday', '星期六': 'Saturday',
  '活动类': 'Movable category', '北偏东': 'North by east', '东偏北': 'East by north', '正东方': 'Due east', '东偏南': 'East by south',
  '南偏东': 'South by east', '正南方': 'Due south', '南偏西': 'South by west', '西偏南': 'West by south', '正西方': 'Due west', '西偏北': 'West by north', '北偏西': 'North by west',
  '仅供参考，不承诺特定结果，不替代法律、投资、医疗等专业意见。': 'For reflection only. No outcome is guaranteed. This does not replace legal, investment, medical, or other professional advice.',
  '存档、每天的运势、问玥神、缘分合盘、时辰校准，都在执天玄玑网站 xuanji-astro.com。': 'Profile archive, daily readings, asking Yueshen, fate compatibility, and birth-time calibration are all on the Xuanji website, xuanji-astro.com (currently in Chinese).',
  '「宝殿」': '「宝殿」', '「我的档案」': '「我的档案」', '「时辰校准」': '「时辰校准」', '「复制给AI」': '「复制给AI」', '「我的关系（缘分合盘）」': '「我的关系（缘分合盘）」',
  '；橙色「换挡」是交大运前后一年，两套在同一块都有动静': '; orange "shift year" marks the year around a decade-cycle change, when both systems stir in the same area',
  '关键一步': 'Key step', '关键两步': 'Two key steps', '关键三步': 'Three key steps',
  '换挡年 · ': 'Shift year · ', '换挡': 'Shift', '认可': 'recognition',
  '事业认可： ': 'Career recognition: ', '「事业认可」说成考试升学；领域名本身不改': 'read "career recognition" as education and exams; the domain name itself stays unchanged',
  '闰月前半月算本月，十六起算下月': 'The first half of a leap month counts as that month; from the 16th onward it counts as the next month',
  '执天玄玑 / Xuanji · 本地报告。存档、每天的运势、问玥神、缘分合盘、时辰校准，都在执天玄玑网站 xuanji-astro.com。仅作自我探索，不作为医学、法律、投资或人员选拔依据。': 'Xuanji local report. Profile archive, daily readings, asking Yueshen, fate compatibility, and birth-time calibration are all on the Xuanji website, xuanji-astro.com (currently in Chinese). For self-exploration only; not a basis for medical, legal, investment, or hiring decisions.'
});

const ZW_NAMES = {
  '七杀':'Qi Sha','三台':'San Tai','丧门':'Sang Men','临官':'Lin Guan','亡神':'Wang Shen','伏兵':'Fu Bing','八座':'Ba Zuo','养':'Nourishment',
  '冠带':'Guan Dai','凤阁':'Feng Ge','副截':'Secondary Jie','副旬':'Secondary Xun','力士':'Li Shi','劫煞':'Jie Sha','华盖':'Hua Gai','博士':'Bo Shi',
  '台辅':'Tai Fu','右弼':'You Bi','吊客':'Diao Ke','咸池':'Xian Chi','喜神':'Xi Shen','地劫':'Di Jie','地空':'Di Kong','墓':'Storage',
  '大耗':'Da Hao','天伤':'Tian Shang','天使':'Tian Shi','天刑':'Tian Xing','天厨':'Tian Chu','天同':'Tian Tong','天哭':'Tian Ku','天喜':'Tian Xi',
  '天姚':'Tian Yao','天官':'Tian Guan','天寿':'Tian Shou','天巫':'Tian Wu','天府':'Tian Fu','天德':'Tian De','天才':'Tian Cai','天月':'Tian Yue',
  '天机':'Tian Ji','天梁':'Tian Liang','天煞':'Tian Sha','天相':'Tian Xiang','天福':'Tian Fu','天空':'Tian Kong','天虚':'Tian Xu','天贵':'Tian Gui',
  '天钺':'Tian Yue','天马':'Tian Ma','天魁':'Tian Kui','太阳':'Sun','太阴':'Tai Yin','奏书':'Zou Shu','孤辰':'Gu Chen','官符':'Guan Fu',
  '寡宿':'Gua Su','封诰':'Feng Gao','将军':'Jiang Jun','将星':'Jiang Xing','小耗':'Xiao Hao','岁建':'Sui Jian','岁破':'Sui Po','岁驿':'Sui Yi',
  '左辅':'Zuo Fu','巨门':'Ju Men','帝旺':'Di Wang','年解':'Nian Jie','廉贞':'Lian Zhen','恩光':'En Guang','息神':'Xi Shen','截空':'Jie Kong',
  '指背':'Zhi Bei','擎羊':'Qing Yang','攀鞍':'Pan An','文昌':'Wen Chang','文曲':'Wen Qu','旬空':'Xun Kong','晦气':'Hui Qi','月德':'Yue De',
  '月煞':'Yue Sha','武曲':'Wu Qu','死':'End stage','沐浴':'Mu Yu','火星':'Mars','灾煞':'Zai Sha','病':'Challenge stage','病符':'Bing Fu',
  '白虎':'Bai Hu','破军':'Po Jun','破碎':'Po Sui','禄存':'Lu Cun','紫微':'Zi Wei','红鸾':'Hong Luan','绝':'Completion stage','胎':'Conception stage',
  '蜚廉':'Fei Lian','衰':'Decline stage','解神':'Jie Shen','贪狼':'Tan Lang','贯索':'Guan Suo','铃星':'Ling Xing','长生':'Chang Sheng',
  '阴煞':'Yin Sha','陀罗':'Tuo Luo','青龙':'Qing Long','飞廉':'Fei Lian','龙德':'Long De','龙池':'Long Chi'
};
Object.assign(ENGLISH_TERMS, ZW_NAMES);

for (const key of Object.keys(ENGLISH_TERMS)) if (/^[\p{Script=Han}]{1,3}\s+$|^\s+[\p{Script=Han}]{1,3}$/u.test(key)) delete ENGLISH_TERMS[key];
Object.assign(ENGLISH_TERMS, EN_PHRASES);
ENGLISH_TERMS['七杀'] = 'Challenge';   // BaZi Ten God (glossary); Zi Wei output uses ZIWEI_TERMS below
// Zi Wei names that collide with BaZi or Western terms; passed only to Zi Wei charts and Zi Wei focus reports
// twelve life stages in the Zi Wei grid: one short word each (same gentle wording as the BaZi side)
const ZW_STAGES = { 长生: 'Growth', 沐浴: 'Bath', 冠带: 'Crown', 临官: 'Office', 帝旺: 'Peak', 衰: 'Decline', 病: 'Strain', 死: 'Rest', 墓: 'Storage', 绝: 'Close', 胎: 'Seed', 养: 'Nurture' };
export const ZIWEI_TERMS = { ...ZW_NAMES, 正北方: 'N', 北偏东: 'NNE', 东偏北: 'ENE', 正东方: 'E', 东偏南: 'ESE', 南偏东: 'SSE', 正南方: 'S', 南偏西: 'SSW', 西偏南: 'WSW', 正西方: 'W', 西偏北: 'WNW', 北偏西: 'NNW', '<i>真太阳时</i>': '<i>True solar time</i>', 宫: 'Palace', 干支: 'Stem-branch', 节气四柱: 'Solar-term pillars', '<i>本宫自化</i>': '<i>Self-transformation</i>', '<i>对宫化入</i>': '<i>From the opposite palace</i>', 七杀: 'Qi Sha', 太阳: 'Tai Yang', 火星: 'Huo Xing', 太阴: 'Tai Yin', 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji', 天福: 'Tian Fu (Blessing)', 天月: 'Tian Yue (Moon)' };

const escapeRE = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const translateRuns = (text, map) => {
  const entries = Object.entries(map).filter(([source]) => source);
  if (!entries.length) return text;
  const lookup = Object.fromEntries(entries);
  const pattern = new RegExp(entries.map(([source]) => escapeRE(source)).sort((a, b) => b.length - a.length).join('|'), 'g');
  return text.replace(pattern, (source) => ` ${lookup[source]} `);
};
// AI translations: sentences (6+ characters, or containing punctuation) replace anywhere; short keys only replace a whole
// Chinese run, so a short server word such as 周岁 or 扶抑 cannot cut a template sentence into fragments.
const translateAI = (text, map) => {
  const entries = Object.entries(map).filter(([source]) => source && /[\p{Script=Han}]/u.test(source));
  if (!entries.length) return text;
  const long = entries.filter(([source]) => isLongKey(source));
  return translateRuns(text, Object.fromEntries(long));
};
// short AI keys (under 6 characters, no punctuation) are applied last, run by run, so they never split a built-in sentence
const isLongKey = (source) => [...source].length >= 6 || /[^\p{Script=Han}]/u.test(source);
const shortKeys = (map) => Object.fromEntries(Object.entries(map || {}).filter(([source]) => source && /[\p{Script=Han}]/u.test(source) && !isLongKey(source)));

// 0.1.1-en.1: a Chinese run is translated only as a whole glossary entry, a fixed pattern, or a chain of chart parts
// (planets, signs, Western aspects, “in”, natal). Anything else stays Chinese so assertEnglish reports TRANSLATION_MISSING
// and the AI supplies a reviewed translation. Before this, single characters (的 是 不 天 周 …) were glued into word salad
// such as “Yue De Gui person” or “5 week years old”, and the missing-translation gate never saw it.
const HAN_RUN = /[\p{Script=Han}]+/gu;
const SEGMENT = /[\p{Script=Han}][\p{Script=Han}\p{N} \t\u3000，。；：、（）「」【】·—～？！→×%+.\-]*/gu;   // one line at a time
const TERM_ENTRIES = Object.entries(ENGLISH_TERMS).filter(([source]) => source);
const MIXED_TERMS = Object.fromEntries(TERM_ENTRIES.filter(([source]) => /[^\p{Script=Han}]/u.test(source)));   // full phrases that span punctuation or spaces
const WHOLE_TERMS = Object.fromEntries(TERM_ENTRIES.filter(([source]) => !/[^\p{Script=Han}]/u.test(source)));
const CHART_BODIES = ['下降', '天底', '太阳', '月亮', '水星', '金星', '火星', '木星', '土星', '天王星', '天王', '海王星', '海王', '冥王星', '冥王', '凯龙', '北交点', '南交点', '莉莉丝', '福点', '宿命点', '东方点', '谷神', '智神', '婚神', '灶神', '罗睺', '计都', '上升', '天顶'];
const CHART_SIGNS = ['白羊', '金牛', '双子', '巨蟹', '狮子', '处女', '天秤', '天蝎', '射手', '摩羯', '水瓶', '双鱼'];
const CHART_ASPECTS = ['合相', '六合', '刑', '拱', '冲', '合'];   // Western meanings: only valid next to a planet or point
const CHART_PARTS = [...CHART_BODIES, ...CHART_SIGNS.flatMap((x) => [x + '座', x]), ...CHART_ASPECTS, '落', '在', '本命'];
const PART_EN = { ...Object.fromEntries(CHART_SIGNS.map((x) => [x + '座', WHOLE_TERMS[x]])), '本命': 'natal', '在': 'in', '下降': 'Descendant', '天底': 'IC' };
const PART_RE = new RegExp(CHART_PARTS.sort((a, b) => b.length - a.length).map(escapeRE).join('|'), 'gy');
const STEM_EN = { 甲: 'Jia', 乙: 'Yi', 丙: 'Bing', 丁: 'Ding', 戊: 'Wu', 己: 'Ji', 庚: 'Geng', 辛: 'Xin', 壬: 'Ren', 癸: 'Gui' };
const BRANCH_EN = { 子: 'Zi', 丑: 'Chou', 寅: 'Yin', 卯: 'Mao', 辰: 'Chen', 巳: 'Si', 午: 'Wu', 未: 'Wei', 申: 'Shen', 酉: 'You', 戌: 'Xu', 亥: 'Hai' };
const ELEMENT_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
function composeRun(run) {
  if (WHOLE_TERMS[run] !== undefined) return WHOLE_TERMS[run];
  if (/^([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])+$/.test(run)) return run.match(/../g).map((p) => `${STEM_EN[p[0]]} ${BRANCH_EN[p[1]]}`).join(' · ');
  if (/^[甲乙丙丁戊己庚辛壬癸][木火土金水]$/.test(run)) return `${STEM_EN[run[0]]} ${ELEMENT_EN[run[1]]}`;
  const parts = []; PART_RE.lastIndex = 0; let m;
  while (PART_RE.lastIndex < run.length && (m = PART_RE.exec(run))) parts.push(m[0]);
  if (parts.join('') !== run || parts.length < 2) return null;
  if (parts.some((p) => CHART_ASPECTS.includes(p)) && !parts.some((p) => CHART_BODIES.includes(p))) return null;
  return parts.map((p) => PART_EN[p] ?? WHOLE_TERMS[p]).join(' ');
}

// Fixed sentence shapes where the template splices chart data into Chinese word order. Each rule only fires on a whole
// Chinese run (no Chinese character directly before or after), so it cannot reach into an unrelated sentence.
const NB = '(?<![\\p{Script=Han}])', NA = '(?![\\p{Script=Han}])';
const alt = (xs) => xs.slice().sort((a, b) => b.length - a.length).map(escapeRE).join('|');
const NAK_ZH = ['娄', '胃', '昴', '毕', '觜', '参', '井', '鬼', '柳', '星', '张', '翼', '轸', '角', '亢', '氐', '房', '心', '尾', '箕', '斗', '女', '虚', '危', '室', '壁', '奎'];
const NAK_EN = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const NAK = Object.fromEntries(NAK_ZH.map((z, i) => [z, NAK_EN[i]]));
const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4 };
const ZW_STAR = { 紫微: 'Zi Wei', 天机: 'Tian Ji', 太阳: 'Tai Yang', 武曲: 'Wu Qu', 天同: 'Tian Tong', 廉贞: 'Lian Zhen', 天府: 'Tian Fu', 太阴: 'Tai Yin', 贪狼: 'Tan Lang', 巨门: 'Ju Men', 天相: 'Tian Xiang', 天梁: 'Tian Liang', 七杀: 'Qi Sha', 破军: 'Po Jun', 左辅: 'Zuo Fu', 右弼: 'You Bi', 文昌: 'Wen Chang', 文曲: 'Wen Qu', 天魁: 'Tian Kui', 天钺: 'Tian Yue', 禄存: 'Lu Cun', 天马: 'Tian Ma', 擎羊: 'Qing Yang', 陀罗: 'Tuo Luo', 火星: 'Huo Xing', 铃星: 'Ling Xing', 地空: 'Di Kong', 地劫: 'Di Jie' };
const ZW_MAJOR = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'];
const ZW_PALACE = { 命宫: 'Life Palace', 兄弟: 'Siblings Palace', 夫妻: 'Partnership Palace', 子女: 'Children Palace', 财帛: 'Wealth Palace', 疾厄: 'Health Palace', 迁移: 'Travel Palace', 交友: 'Friends Palace', 仆役: 'Friends Palace', 官禄: 'Career Palace', 田宅: 'Property Palace', 福德: 'Wellbeing Palace', 父母: 'Parents Palace' };
const MUT = { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' };
const ABBR = { 太: 'Sun', 日: 'Sun', 月: 'Moon', 水: 'Mercury', 金: 'Venus', 火: 'Mars', 木: 'Jupiter', 土: 'Saturn', 天: 'Uranus', 海: 'Neptune', 冥: 'Pluto' };
const ASPECT_EN = { 合: 'conjunct', 冲: 'opposite', 刑: 'square', 拱: 'trine', 六合: 'sextile' };
const EL4 = { 火: 'Fire', 土: 'Earth', 风: 'Air', 水: 'Water' };
const DECIDED = { 强: 'Strong Day Master', 弱: 'Weak Day Master', 偏强: 'Moderately strong Day Master', 偏弱: 'Moderately weak Day Master', 中和: 'Balanced Day Master' };
const SCHOOL_EN = { 扶抑派: 'Strength-balancing school', 调候派: 'Climate-balancing school', 格局派: 'Structure school' };
const DOMAINS = ['事业认可', '迁移远方', '事业', '财富', '学业', '感情', '家庭', '健康', '人际', '自我', '工作', '远方', '钱财', '学习', '官非', '钱'];
const GZ = '[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]', STEM = '[甲乙丙丁戊己庚辛壬癸]', EL = '[木火土金水]';
const gz = (x) => `${STEM_EN[x[0]]} ${BRANCH_EN[x[1]]}`;
const els = (x) => [...x].map((c) => ELEMENT_EN[c]).join(', ');
const body = (x) => PART_EN[x] || WHOLE_TERMS[x] || x;
const palace = (x) => ZW_PALACE[x] || (new RegExp('^' + GZ + '$').test(x) ? gz(x) : x);
const P = (src, fn) => [new RegExp(src, 'gu'), fn];
const BODIES = alt(CHART_BODIES), SIGNS = alt(CHART_SIGNS), STARS = alt(Object.keys(ZW_STAR)), MAJORS = alt(ZW_MAJOR), PALACES = alt(Object.keys(ZW_PALACE));
const PATTERNS = [
  // numbers spliced into labels
  P(NB + '力量第\\s*(\\d+)', (_, n) => ` Strength rank ${n} `),
  P(NB + '这张盘最响的\\s*(\\d+)\\s*件事', (_, n) => ` The ${n} strongest themes in this chart `),
  P(NB + '大限从\\s*(\\d+)\\s*岁起' + NA, (_, n) => ` Decade cycles begin at age ${n} `),
  P(NB + '总分\\s*(-?\\d+)\\s*分摊到\\s*(十二|\\d+)\\s*个座。?', (_, a, b) => ` ${a} points spread across ${b === '十二' ? 'twelve' : b} signs. `),
  P(NB + '总分\\s*(-?\\d+)', (_, n) => ` Total score ${n} `),
  P(NB + '合计\\s*(-?\\d+)', (_, n) => ` Total ${n} `),
  P(NB + '最高\\s*(\\d+)\\s*分在' + NA, (_, n) => ` Highest: ${n} points in `),
  P(NB + '上升会换\\s*(\\d+)\\s*个座' + NA, (_, n) => ` the Ascendant could fall in any of ${n} signs `),
  P(NB + '上升在(' + SIGNS + ')、(' + SIGNS + ')之间' + NA, (_, a, b) => ` Ascendant between ${body(a)} and ${body(b)} `),
  P(NB + '现在虚岁\\s*(\\d+)', (_, n) => ` Nominal age now ${n} `),
  P('(\\d{4})\\s*年交运（那年满\\s*(\\d+)\\s*周岁）', (_, y, n) => ` ${y}: new decade cycle (age ${n} that year) `),
  P('(\\d+)\\s*周岁起运', (_, n) => ` Decade cycles begin at age ${n} `),
  P('(\\d+)\\s*周岁交运', (_, n) => ` New decade cycle at age ${n} `),
  P(NB + '第\\s*([\\d、,\\s]+?)\\s*个太阴日', (_, n) => ` lunar day ${n.trim()} `),
  P(NB + '玄玑看见的你的\\s*(\\d{4})', (_, y) => ` Your ${y} as Xuanji sees it `),
  P(NB + '你在\\s*(\\d{4})', (_, y) => ` You in ${y} `),
  // Vedic
  P(NB + '(' + alt(NAK_ZH) + ')宿第([一二三四])分' + NA, (_, k, n) => ` ${NAK[k]} pada ${CN_NUM[n]} `),
  P(NB + '(' + alt(NAK_ZH) + ')宿([1-4])' + NA, (_, k, n) => ` ${NAK[k]} pada ${n} `),
  P(NB + '(' + alt(NAK_ZH) + ')宿' + NA, (_, k) => ` ${NAK[k]} `),
  P(NB + '(' + BODIES + ')小运里的第三级运' + NA, (_, b) => ` Pratyantardasha within the ${body(b)} Antardasha `),
  P(NB + '(' + BODIES + ')大运' + NA, (_, b) => ` ${body(b)} Mahadasha `),
  P(NB + '(' + BODIES + ')小运' + NA, (_, b) => ` ${body(b)} Antardasha `),
  P(NB + '(' + BODIES + ')管' + NA, (_, b) => ` ${body(b)} rules `),
  P(NB + '从(上升|月亮|金星)看：?\\s*(<span class="[yn]">)?(有|没有)(</span>)?', (_, f, s1, y, s2) => ` From ${f === '上升' ? 'the Ascendant' : body(f)}: ${s1 || ''}${y === '有' ? 'yes' : 'no'}${s2 || ''} `),
  // Zi Wei
  P(NB + '本宫自化([禄权科忌])' + NA, (_, m) => ` Self-transformation Hua ${MUT[m]} `),
  P(NB + '对宫化入([禄权科忌]+)' + NA, (_, m) => ` Hua ${[...m].map((c) => MUT[c]).join(' and ')} from the opposite palace `),
  P(NB + '自化([禄权科忌])' + NA, (_, m) => ` Self Hua ${MUT[m]} `),
  P(NB + '(' + STARS + ')化([禄权科忌])' + NA, (_, s, m) => ` ${ZW_STAR[s]} Hua ${MUT[m]} `),
  P(NB + '(流年|大限)?命宫在(' + PALACES + '|' + GZ + ')' + NA, (_, k, x) => ` ${k === '流年' ? 'Annual ' : k === '大限' ? 'Decade ' : ''}Life Palace ${ZW_PALACE[x] ? 'in the ' : 'at '}${palace(x)} `),
  P(NB + '命宫(' + GZ + ')' + NA, (_, x) => ` Life Palace ${gz(x)} `),
  P(NB + '身宫落在(' + PALACES + ')' + NA, (_, x) => ` Body Palace in the ${palace(x)} `),
  P(NB + '走(' + PALACES + ')这一步大限' + NA, (_, x) => ` in the ${palace(x)} decade `),
  P(NB + '在(' + PALACES + ')' + NA, (_, x) => ` in the ${palace(x)} `),
  P(NB + '命主(' + STARS + ') · 身主(' + STARS + ')', (_, a, b) => ` Life ruler ${ZW_STAR[a]} · Body ruler ${ZW_STAR[b]} `),
  P(NB + '(' + MAJORS + ')(' + MAJORS + ')' + NA, (_, a, b) => ` ${ZW_STAR[a]}, ${ZW_STAR[b]} `),
  P(NB + '([阴阳])([男女])' + NA, (_, y, s) => ` ${y === '阳' ? 'Yang' : 'Yin'} ${s === '男' ? 'male' : 'female'} `),
  // BaZi
  P(NB + '(' + STEM + ')(' + EL + ')日主' + NA, (_, s, e) => ` ${STEM_EN[s]} ${ELEMENT_EN[e]} Day Master `),
  P(NB + '(' + GZ + ')日出生' + NA, (_, x) => ` Born on a ${gz(x)} day `),
  P(NB + '(' + GZ + ')年' + NA, (_, x) => ` ${gz(x)} year `),
  P(NB + '属([阴阳])(' + EL + ')' + NA, (_, y, e) => ` ${y === '阳' ? 'Yang' : 'Yin'} ${ELEMENT_EN[e]} `),
  P(NB + '喜(' + EL + '+)\\s*忌(' + EL + '+)' + NA, (_, a, b) => ` Favors ${els(a)} · Avoids ${els(b)} `),
  P(NB + '(' + EL + '{2,5})' + NA, (_, x) => ` ${els(x)} `),
  P(NB + '配偶星属(' + EL + ')' + NA, (_, e) => ` Partner star: ${ELEMENT_EN[e]} `),
  P(NB + '命主星(' + BODIES + ')落', (_, b) => ` Chart ruler ${body(b)} in `),
  P(NB + '(' + BODIES + ')压在', (_, b) => ` ${body(b)} sits on `),
  P(NB + '(' + alt(DOMAINS) + ')在动' + NA, (_, d) => ` ${WHOLE_TERMS[d] || d} in motion `),
  P(NB + '([太日月水金火木土])(六合|[合冲刑拱])([日月水金火木土天海冥])' + NA, (_, a, x, b) => ` ${ABBR[a]} ${ASPECT_EN[x]} ${ABBR[b]} `),
  P(NB + '先按(' + alt(Object.keys(SCHOOL_EN)) + ')来说' + NA, (_, s) => ` For now, read by the ${SCHOOL_EN[s]} `),
  P(NB + '真太阳时落在([子丑寅卯辰巳午未申酉戌亥])时，离([子丑寅卯辰巳午未申酉戌亥])时交界\\s*(\\d+)\\s*分钟。?', (_, h, b, n) => ` True solar time falls in the ${BRANCH_EN[h]} hour, ${n} minutes from the ${BRANCH_EN[b]} hour boundary. `),
  P(NB + '出生时辰经定时辰定在([子丑寅卯辰巳午未申酉戌亥])时?（按你说的大事和回答）。?', (_, h) => ` Birth hour set to the ${BRANCH_EN[h]} hour through rectification (based on the events and answers you gave). `),
  P(NB + '([火土风水])象\\s*·\\s*一宫' + NA, (_, e) => ` ${EL4[e]} sign · House 1 `),
  P(NB + '([火土风水])象\\s*·', (_, e) => ` ${EL4[e]} sign · `),
  P(NB + '结论：身(强|弱|偏强|偏弱|中和)（按你答的\\s*(\\d+)\\s*道题(?:和说的\\s*(\\d+)\\s*件大事)?定的，你的经历高于几家算法）', (_, d, n, m) => ` Conclusion: ${DECIDED[d]} (set from the ${n} questions you answered${m ? ` and the ${m} major events you shared` : ''}; your experience outranks the algorithms) `),
  P(NB + '结论：身(强|弱|偏强|偏弱|中和)（按你对这几年的体感定的，体感高于几家算法）', (_, d) => ` Conclusion: ${DECIDED[d]} (based on how these years felt to you; your felt experience outranks the algorithms) `),
  P(NB + '按你答的\\s*(\\d+)\\s*道题(?:和说的\\s*(\\d+)\\s*件大事)?定的', (_, n, m) => ` set from the ${n} questions you answered${m ? ` and the ${m} major events you shared` : ''} `),
  P(NB + '这张盘按特殊格局（([^）]+)）论，喜忌按格局取，不按身强身弱这套', (_, g) => ` This chart is read as a special structure (${WHOLE_TERMS[g] || g}); supportive and unfavorable elements follow the structure, not Day Master strength `),
  P(NB + '隔壁型\\s*([A-Z]{4})：主导功能一样是\\s*([A-Z][a-z])，把你们分开的是辅助功能：你是\\s*([A-Z][a-z])，它是\\s*([A-Z][a-z])。?', (_, ty, a, b, c) => ` Neighboring type ${ty}: the same dominant function, ${a}; what separates you is the auxiliary function — yours is ${b}, theirs is ${c}. `),
  P(NB + '(' + GZ + ')(日|时)' + NA, (_, x, k) => ` ${gz(x)} ${k === '日' ? 'day' : 'hour'} `),
  P(NB + '出生时间差\\s*(\\d+)\\s*分钟，大运交接日前后约差\\s*(<b>)?\\s*(\\d+)\\s*天\\s*(</b>)?(；第三级运一段只有几周、第四级只有几天，跟着一起挪)?。?', (_, n, b1, d, b2, tail) => ` A ${n}-minute birth-time margin moves the dasha change dates by about ${b1 || ''}${d} days${b2 || ''}${tail ? '; third-level periods last only weeks and fourth-level ones only days, so they shift with it' : ''}. `),
  P('(\\d{4}[.\\-]\\d{2})\\s*(起|开始)' + NA, (_, d) => ` from ${d} `),
  P(NB + '现在在第\\s*(\\d+)\\s*段，到', (_, n) => ` currently in phase ${n}, until `),
  P(NB + '下一轮\\s*([A-Za-z]+ \\d{4}|\\d{4}(?:[.\\-]\\d{2})?)\\s*开始' + NA, (_, d) => ` the next cycle starts ${d} `),
  P(NB + '化([禄权科忌])' + NA, (_, m) => ` Hua ${MUT[m]} `),
  P(NB + '(八字|星盘|西盘|印占|紫微|人格)给的(日子)?' + NA, (_, x, d) => ` ${d ? 'dates from ' : 'from '}${WHOLE_TERMS[x] || x} `),
  P(NB + '(\\d+)\\s*天' + NA, (_, n) => ` ${n} day${n === '1' ? '' : 's'} `),
  P(NB + '取([一-龥]{1,3}格)' + NA, (_, g) => ` using the ${WHOLE_TERMS[g] || g} `),
  P(NB + '(' + BODIES + ')进宫' + NA, (_, b) => ` ${body(b)} changes house `),
  P(NB + '(' + BODIES + ')进' + NA, (_, b) => ` ${body(b)} enters `),
  P('(\\d+)\\s*种判法一致', (_, n) => ` ${n} methods agree `),
  P(NB + '(白分|黑分)(满月|新月)' + NA, (_, w, d) => ` ${w === '白分' ? 'Waxing' : 'Waning'}, ${d === '满月' ? 'full moon (Purnima)' : 'new moon (Amavasya)'} `),
  P(NB + '(白分|黑分)(初[一二三四五六七八九十]|十[一二三四五])' + NA, (_, w, d) => ` ${w === '白分' ? 'Waxing' : 'Waning'} lunar day ${({初一:1,初二:2,初三:3,初四:4,初五:5,初六:6,初七:7,初八:8,初九:9,初十:10,十一:11,十二:12,十三:13,十四:14,十五:15})[d]} `),
  P(NB + '描了边的四化落在(' + PALACES + ')宫?的三方四正里' + NA, (_, x) => ` Outlined transformations fall in the ${palace(x)}'s triad and opposite palaces `),
];
const CN_MONTH = { 正: 1, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 冬: 11, 十二: 12, 腊: 12 };
const cnDay = (d) => { const u = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }; if (d.startsWith('初')) return d === '初十' ? 10 : u[d[1]]; if (d === '三十') return 30; if (d === '二十') return 20; if (d.startsWith('二十') || d.startsWith('廿')) return 20 + u[d.slice(-1)]; if (d.startsWith('十')) return 10 + u[d[1]]; return d; };
PATTERNS.push(P(NB + '今天是农历(' + GZ + ')年(闰)?(十一|十二|[正一二三四五六七八九十冬腊])月(初十|初[一二三四五六七八九]|三十|二十[一二三四五六七八九]?|廿[一二三四五六七八九]|十[一二三四五六七八九])' + NA,
  (_, y, leap, m, d) => ` Today is ${leap ? 'leap ' : ''}lunar month ${CN_MONTH[m]}, day ${cnDay(d)} of the ${gz(y)} year `));
function applyPatterns(s) { for (const [re, fn] of PATTERNS) s = s.replace(re, fn); return s; }

export function localizeText(value, translations = {}) {
  let s = String(value ?? '');
  s = translateAI(s, translations);
  s = s.replace(/出生后\s*(\d+)\s*年\s*(\d+)\s*月\s*(\d+)\s*天\s*(\d+)\s*小时\s*(\d+)\s*分\s*起运/g, (_, y, m, d, h, mi) => ` Decade cycles start ${y} years, ${m} months, ${d} days, ${h} hours and ${mi} minutes after birth `);
  s = s.replace(/((?:\d{1,2}、)*\d{1,2})\s*宫宫主/g, (_, l) => ` ruler of House${l.includes('、') ? 's' : ''} ${l.split('、').join(', ')} `);
  s = s.replace(/八分力（SAV，总\s*(\d+)）：最高\s*(\d+)\s*分在\s*(\d+)\s*宫，最低\s*(\d+)\s*分在\s*(\d+)\s*宫；28\s*分以上算偏强/g, (_, t, a, h1, b, h2) => ` Ashtakavarga (SAV, total ${t}): highest ${a} points in House ${h1}, lowest ${b} points in House ${h2}; 28 or more counts as strong `);
  s = s.replace(/(\d+)\s*～\s*(\d+)\s*岁/g, (_, a, b) => ` ages ${a}–${b} `);
  s = s.replace(/(\d{4})\s*年\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])：/g, (_, y, g) => ` ${y} (${STEM_EN[g[0]]} ${BRANCH_EN[g[1]]}): `);
  s = s.replace(/再往后看\s*·\s*(\d{4})–(\d{4})\s*年/g, (_, a, b) => ` Looking further ahead · ${a}–${b} `);
  s = s.replace(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*起/g, (_, y, m) => ` from ${MONTHS[+m - 1]} ${y} `);
  s = s.replace(/(\d{4})\s*年\s*(上|下)半年/g, (_, y, h) => ` ${h === '上' ? 'first' : 'second'} half of ${y} `);
  s = s.replace(/(\d{4})\s*年\s*(起|以后|之后)/g, (_, y) => ` from ${y} `);
  s = s.replace(/(\d{1,2})\s*月\s*(上|中|下)旬/g, (_, m, p) => ` ${({ 上: 'early', 中: 'mid', 下: 'late' })[p]} ${MONTHS[+m - 1]} `);
  s = s.replace(/(\d{4})\s*年\s*(\d{1,2})\s*月/g, (_, y, m) => `${MONTHS[+m - 1]} ${y}`);
  s = s.replace(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, (_, m, d) => `${MONTHS[+m - 1]} ${d}`);
  s = s.replace(/(\d{1,2})\s*月/g, (_, m) => MONTHS[+m - 1]);
  s = s.replace(/(?<![\p{Script=Han}])([日月水金火木土天海冥])进?\s*(\d{1,2})\s*宫(?![\p{Script=Han}])/gu, (_, a, n) => ` ${ABBR[a]} → House ${n} `);   // server short transit tags such as 土8宫
  s = s.replace(/第\s*(\d{1,2})\s*宫(?![位主头])/g, 'House $1');
  s = s.replace(/(\d{1,2})\s*宫(?![位主头])/g, 'House $1');
  s = s.replace(/(\d{4})\s*年(?![\p{Script=Han}])/gu, '$1');
  s = s.replace(/((?:\d+、)+\d+)\s*岁(?![\p{Script=Han}])/gu, (_, l) => ` ages ${l.split('、').join(', ')} `);
  s = s.replace(/(\d+)\s*岁(?![\p{Script=Han}])/gu, ' age $1 ');
  s = s.replace(/(\d+)\s*年(?![\p{Script=Han}])/gu, ' $1 years ');
  s = applyPatterns(s);   // fixed sentence shapes first, so older punctuation fragments in the glossary cannot eat half a sentence
  s = translateRuns(s, MIXED_TERMS);
  // A segment (Chinese text with its digits, spaces and Chinese punctuation) is translated only if every run in it is;
  // otherwise the whole segment stays Chinese, so TRANSLATION_MISSING_ITEMS reports the full sentence, not loose pieces.
  const short = shortKeys(translations);
  s = s.replace(SEGMENT, (seg) => {
    const runs = seg.match(HAN_RUN) || [], en = runs.map((run) => short[run] ?? composeRun(run));
    if (en.some((x) => x == null)) return '\u0001' + seg + '\u0002';   // kept verbatim (punctuation too) so the missing item matches the source
    let i = 0;
    return seg.replace(HAN_RUN, () => ` ${en[i++]} `);
  });
  return s.split(/(\u0001[^\u0002]*\u0002)/).map((part) => (part.startsWith('\u0001') ? part.slice(1, -1) : finishEnglish(part))).join('').trim();
}

function finishEnglish(s) {
  s = s.replace(/[，]/g, ', ').replace(/[。]/g, '. ').replace(/[；]/g, '; ').replace(/[：]/g, ': ').replace(/[、]/g, ', ');
  s = s.replace(/[「]/g, '“').replace(/[」]/g, '”').replace(/[【]/g, '[').replace(/[】]/g, ']');
  s = s.replace(/[（]/g, '(').replace(/[）]/g, ')').replace(/[！]/g, '!').replace(/[？]/g, '?');
  return s.replace(/[ \t]{2,}/g, ' ').replace(/ +\n/g, '\n').replace(/\s+([,.;:!?])/g, '$1').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
    .replace(/“\s+/g, '“').replace(/\s+”/g, '”').replace(/\[\s+/g, '[').replace(/\s+\]/g, ']').replace(/＝/g, ' = ').replace(/／/g, '/').replace(/\u3000/g, ' ').replace(/～/g, '–').replace(/\s*｜\s*/g, ' | ').replace(/(^|\n)\s*([IVX]+), /g, '$1$2. ').replace(/(<[^>]*>)|([A-Za-z0-9])\(/g, (m, tag, ch) => tag || ch + ' (')   // text only: url(#id) inside attributes must stay intact.replace(/\bXuanji\s+Xuanji\b/g, 'Xuanji').replace(/\bReflection\s+Xuanji\b/g, 'Reflection · Xuanji')
    .replace(/No\.\s*([IVX]+)\s*minute/g, 'Pada $1');
}

export function localizeData(value, translations = {}) {
  if (typeof value === 'string') return localizeText(value, translations);
  if (Array.isArray(value)) return value.map((v) => localizeData(v, translations));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeData(v, translations)]));
  return value;
}

export function localizeHtml(html, translations = {}) {
  const clean = String(html).replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
    // doc headings split the title across a styling span (e.g. 玄玑<span>怎么看</span>); merge so full-phrase glossary entries match
    .replace(/(<div class="t">[^<]*)<span>([^<]*)<\/span>(<\/div>)/g, '$1$2$3')
    .replace(/(<span class="seal3 [a-z]">)\s*玄\s*(<\/span>)/g, '$1X$2');   // round Xuanji seal: one letter fits, the full name does not
  const layout = '<style>.cover .ct{letter-spacing:.06em!important}.mx .rl,.mx .cl span{overflow-wrap:break-word;hyphens:auto}.subhead{letter-spacing:.04em!important}.zd-st,.zd-h1{min-width:0;overflow-wrap:anywhere}.zd-st{white-space:normal}@media(max-width:559px){.zd-h1{font-size:8px;padding-left:1px;padding-right:1px}}.brand,.lab,.cv .br,.top .brand,.ztop b{letter-spacing:.06em!important}.cvrow .lab{letter-spacing:.03em!important;line-height:1.4!important;max-width:78%}.cover.seen .seenp{padding-right:72px}.stamp.two{width:auto!important;min-width:72px}.stamp{flex:none}.zsec{break-inside:auto!important;page-break-inside:auto!important}@media(max-width:559px){.top{flex-wrap:wrap;gap:12px}.wrap,.cover,.card,.para,.seenp{overflow-wrap:anywhere}.tags span,.chips span,.chip,.pill{white-space:normal;overflow-wrap:anywhere;max-width:100%}.cv-three .it{flex-wrap:wrap}.cv-three .it em{margin-left:0}.params span,.pc b{white-space:normal;overflow-wrap:anywhere}.pc b{display:block}.pg{overflow-x:hidden}.zsec{overflow-x:auto}.zw,.zst{min-width:680px}pre{white-space:pre-wrap;overflow-wrap:anywhere}svg{max-width:100%;height:auto}.tb{overflow-x:auto}}</style>\n</head>';
  // <style> blocks pass through untouched: the prose clean-up (no space before . or :) used to turn `.connect .qr` into `.connect.qr`,
  // silently dropping descendant CSS rules (the founder QR rendered at 540px and pushed phones sideways)
  return clean.split(/(<style[\s\S]*?<\/style>)/).map((part) => (part.startsWith('<style') ? part.replace(/content:\s*"([^"]*[\p{Script=Han}][^"]*)"/gu, (_, x) => `content:"${localizeText(x, translations).replace(/"/g, '\\"')}"`) : localizeText(part, translations))).join('')
    .replace(/lang=(["'])zh-CN\1/g, 'lang="en"').replace(/<html lang=zh-CN>/g, '<html lang="en">')
    .replace(/<\/b>(?=[\p{L}\p{N}“(<])/gu, '</b> ').replace(/([A-Za-z0-9])(<em>)/g, '$1 $2')
    .replace(/(<\/(?:span|em|i|small|strong)>)(<(?:span|em|small|strong|b)[ >])/g, '$1 $2')
    .replace(/(<\/(?:span|em|i|small|strong)>)(?=[A-Za-z])/g, '$1 ')   // title + subtitle spans no longer run together
    .replace(/(<text[^>]*>)\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s*(<\/text>)/g, (_, a, m, c) => a + m.slice(0, 3) + c)   // chart axes: short month names fit
    .replace(/<svg[\s\S]*?<\/svg>/g, (svg) => svg.replace(/>(\s*)Mostly smooth(\s*)</g, '>$1Smooth$2<').replace(/>(\s*)Slightly tight(\s*)</g, '>$1Tight$2<'))   // chart labels under each year dot
    .replace(/(<text[^>]*>)\s*([八星印底])\s*(<\/text>)/g, (_, a, x, c) => a + ({ 八: 'B', 星: 'W', 印: 'V', 底: 'P' })[x] + c)
    .replace(/<svg class="life"[\s\S]*?<\/svg>/g, (svg) => svg.replace(/(<text[^>]*>)\s*([A-Z][a-z]+ [A-Z][a-z]+)\s*·[^<]*(<\/text>)/g, '$1$2$3').replace(/(<text[^>]*>)\s*([A-Z][a-z]+) (?:Mahadasha|Decade cycle)\s*(<\/text>)/g, '$1$2$3'))
    .replace(/<span class="(sy [a-z][^"]*)">[^<]*<\/span>/g, (_, cls) => `<span class="${cls}">${{b:'B',x:'W',y:'V',d:'P'}[cls.split(' ')[1]]||'X'}</span>`)
    .replace(/\s(id|href)=(["'])(.*?)\2/g, (_, name, quote, value) => {
      const normalized = name === 'id' || value.startsWith('#') ? value.trim().toLowerCase().replace(/\s+/g, '-').replace(/-+/g, '-') : value;
      return ` ${name}=${quote}${normalized}${quote}`;
    })
    .replace('</head>', layout);
}

// Vedic-only vocabulary: tithi names are composed from the day number inside the renderer,
// so the parts are translated here (scoped to Vedic output, where 初一..十四 only mean lunar days)
const VEDIC_TERMS = {
  '白分': 'Waxing', '黑分': 'Waning', '满月': 'full moon', '新月': 'new moon',
  '初一': 'lunar day 1', '初二': 'lunar day 2', '初三': 'lunar day 3', '初四': 'lunar day 4', '初五': 'lunar day 5',
  '初六': 'lunar day 6', '初七': 'lunar day 7', '初八': 'lunar day 8', '初九': 'lunar day 9', '初十': 'lunar day 10',
  '十一': 'lunar day 11', '十二': 'lunar day 12', '十三': 'lunar day 13', '十四': 'lunar day 14',
  '庙': 'Exalted', '陷': 'Debilitated', '大运': 'Mahadasha', '小运': 'Antardasha', '逆': 'R', '子女': 'Children', '父母': 'Parents', '金色＝庙（最强）': 'Gold = Exalted (strongest)', '分': 'virupas', '红色＝陷（最弱）': 'Red = Debilitated (weakest)', '大运走到哪一步，细到哪几个月': 'Pinpoint where your Mahadasha stands, down to the exact months', '照→被照': 'Aspecting → aspected', '照 → 被照': 'Aspecting → aspected', '十二宫': 'Twelve houses', '三个「我是谁」': 'Three core markers (“Who am I”)', '<em>灾变</em>': '<em>Calamity</em>'   // Vedic dignity words; 灾变 as a yoga gloss (as an upagraha it stays Vyatipata)
};

const vedicMonths = (s) => s.replace(/约\s*(\d{1,2})～(\d{1,2})\s*月/g, (_, a, b) => `around ${MONTHS[+a - 1]}–${MONTHS[+b - 1]}`);
export function localizeVedicText(text, translations = {}) { return localizeText(vedicMonths(String(text)), { ...VEDIC_TERMS, 古利卡: 'Gulika', 曼迪: 'Mandi', 烟: 'Dhuma', 灾变: 'Vyatipata', 日晕: 'Parivesha', 虹: 'Indrachapa', 副计都: 'Upaketu', ...translations }); }
const UPG_EN = { 古: 'Gk', 曼: 'Md', 烟: 'Dh', 灾: 'Vy', 晕: 'Pv', 虹: 'Ic', 副计: 'Uk' };
export function localizeVedicHtml(html, translations = {}) {
  const planets = {'日':'☉','月':'☽','火':'♂','木':'♃','水':'☿','金':'♀','土':'♄','罗':'☊','计':'☋'};
  const marked = vedicMonths(String(html)).replace(/>([日月火木水金土罗计])(\s*\d)/g, (_, p, rest) => `>${planets[p]}${rest}`)
    // chart marks without a degree: planets become glyphs, upagrahas English abbreviations (古 曼 … would read as words)
    .replace(/(<text[^>]*>)([日月火木水金土罗计](?:[ ,][日月火木水金土罗计])*)(<\/text>)/g, (_, a, s, c) => a + s.replace(/[日月火木水金土罗计]/g, (p) => planets[p]) + c)
    .replace(/(<text[^>]*>)(古|曼|烟|灾|晕|虹|副计)(<\/text>)/g, (_, a, s, c) => a + UPG_EN[s] + c)
    .replace(/(<tspan[^>]*>)\s*([日月火木水金土罗计])\s*(<\/tspan>)/g, (_, a, s, c) => a + planets[s] + c)
    .replace(/(<tspan[^>]*>)\s*(古|曼|烟|灾|晕|虹|副计)\s*(<\/tspan>)/g, (_, a, s, c) => a + UPG_EN[s] + c)
    .replace(/<th>\s*([日月火木水金土罗计])\s*<\/th>/g, (_, s) => `<th>${planets[s]}</th>`)
    .replace('古＝古利卡 · 曼＝曼迪 · 烟 · 灾＝灾变 · 晕＝日晕 · 虹 · 副计＝副计都', 'Gk = Gulika · Md = Mandi · Dh = Dhuma · Vy = Vyatipata · Pv = Parivesha · Ic = Indrachapa · Uk = Upaketu')
    // nakshatra written as one character plus pada (女 3): the English nakshatra name
    .replace(/<td>([娄胃昴毕觜参井鬼柳星张翼轸角亢氐房心尾箕斗女虚危室壁奎]) ([1-4])<\/td>/g, (_, k, n) => `<td>${NAK[k]} ${n}</td>`)
    // value cells that show a Chinese rendering next to the English original (<b>马</b><em>Horse</em>): keep the original
    .replace(/<b>[\p{Script=Han}]+<\/b><em>([A-Za-z][^<]*)<\/em>/gu, '<b>$1</b>')
    .replace(/(<td>|<span class="s [a-z]+">)\s*([羊牛双蟹狮女秤蝎射摩瓶鱼])\s*(<\/td>|<\/span>)/g, (_, a, x, c) => a + ({ 羊: 'Aries', 牛: 'Taurus', 双: 'Gemini', 蟹: 'Cancer', 狮: 'Leo', 女: 'Virgo', 秤: 'Libra', 蝎: 'Scorpio', 射: 'Sagittarius', 摩: 'Capricorn', 瓶: 'Aquarius', 鱼: 'Pisces' })[x] + c)
    .replace(/<td>\s*([日月火木水金土罗计])\s*<\/td>/g, (_, x) => `<td>${({ 日: 'Sun', 月: 'Moon', 火: 'Mars', 木: 'Jupiter', 水: 'Mercury', 金: 'Venus', 土: 'Saturn', 罗: 'Rahu', 计: 'Ketu' })[x]}</td>`)
    ;
  const css = '<style>th{white-space:nowrap}.tb{overflow-x:auto}.avk b{overflow-wrap:break-word;hyphens:auto}.mini,.mini *{min-width:0;overflow-wrap:anywhere}.mini .t{flex-wrap:wrap;white-space:normal}</style>';
  return dedupeValue(localizeHtml(marked, { ...VEDIC_TERMS, 古利卡: 'Gulika', 曼迪: 'Mandi', 烟: 'Dhuma', 灾变: 'Vyatipata', 日晕: 'Parivesha', 虹: 'Indrachapa', 副计都: 'Upaketu', ...translations })).replace('</head>', css + '</head>');
}
const dedupeValue = (h) => h.replace(/<b>\s*([^<]+?)\s*<\/b>\s*<em>\s*\1\s*<\/em>/g, '<b>$1</b>');   // <b>Tuesday</b><em>Tuesday</em>

export function localizeZiweiHtml(html, translations = {}) {
  const layout = '<style>.ss{gap:4px 7px}.st{min-width:0;max-width:74px;align-items:flex-start}.st b{overflow-wrap:anywhere;text-align:left;line-height:1.15}.bt .pn{white-space:normal;line-height:1.15}.zm .ln{overflow-wrap:anywhere}@media(max-width:559px){.zw{min-width:0;gap:1px}.zst{min-width:0}.strip .row{flex-wrap:wrap}.zr2,.zcs{flex-wrap:wrap}.zc2 i,.zc2 b,.zc2 em{white-space:normal;overflow-wrap:anywhere}.zc2 b{font-size:9px}.zc2 i,.zc2 em{font-size:7px}.lk{flex-wrap:wrap}.zm{min-width:0;padding:6px;gap:3px}.zm .ttl{font-size:15px}.zm .ln{font-size:10px;flex-wrap:wrap}.zm .ln i{width:auto;min-width:44px}.zm .zpc{flex-wrap:wrap;gap:2px 6px;justify-content:flex-start}.zm .zpc em{font-size:11px}.zc{padding:2px}.ss{gap:2px 4px}.st.m b{font-size:11px}.st.j b,.st.x b{font-size:10px}.st.a b{font-size:9px}.st i{font-size:7px;margin-top:1px}.st u{font-size:8px}.ag{font-size:7px;white-space:normal;line-height:1.25;overflow-wrap:anywhere}.bt .zl{font-size:7px;white-space:normal;line-height:1.25}.bt .zl b{white-space:nowrap;margin-left:2px}.bt .pn{font-size:10px}.bt .zr b{font-size:9px}.bt .zr i{font-size:7px}.bt .zr .sg{font-size:7px;padding:1px}.yr{font-size:8px}.dir{font-size:8px}.dir.v{letter-spacing:.1em}}@media print{.zw{grid-template-rows:14px repeat(4,minmax(140px,auto)) 14px}.st.m b{font-size:11px}.st.j b,.st.x b,.st.a b{font-size:9px}.st i{font-size:8px}.ag,.bt .zl{font-size:8px}.bt .pn{font-size:11px}.bt .zr b{font-size:11px}.zm .ln{font-size:10px}.zm .zpc em{font-size:11px}.lk b{font-size:9px}.zc2 i,.zc2 b,.zc2 em{white-space:normal;overflow-wrap:anywhere}.zc2 i{font-size:8px}.zc2 b{font-size:9px}.zc2 em{font-size:7px}.zsec{break-inside:auto!important;page-break-inside:auto!important}}</style>\n</head>';
  const flattened = String(html)
    .replace(/<span class="st [^"]+">[\s\S]*?<\/span>/g, (span) => span.replace(/<br>/g, ''))
    .replace(/([hc])-禄/g, '$1-lu').replace(/([hc])-权/g, '$1-quan').replace(/([hc])-科/g, '$1-ke').replace(/([hc])-忌/g, '$1-ji')
    .replace(/>([禄权科忌])</g, (_, h) => `>${{禄:'Lu',权:'Quan',科:'Ke',忌:'Ji'}[h]}<`)
    .replace(/身<br>宫/g, 'Body<br>Palace');
  const grid = '<style>@media(max-width:559px){.bt .pn{font-size:9px;white-space:normal;word-break:normal;overflow-wrap:normal;line-height:1.1}.zm .ln b{overflow-wrap:normal;word-break:normal;min-width:7em}.zm .ln.pz{flex-wrap:wrap}.zm .ln.pz .zpc{flex:1 1 100%}.zm .ln.pz .zpc span{white-space:nowrap;overflow-wrap:normal}.zm .kv2{display:flex;flex-wrap:wrap;gap:2px 8px}.zm .kv2 span{min-width:0;white-space:normal}}</style>';
  return localizeHtml(flattened.replace(/(\d+)\s*虚岁/g, ' age $1 (nominal) '), { ...ZIWEI_TERMS, ...ZW_STAGES, ...translations })
    .replace(/(<b class="pn">)\s*([^<]+?) Palace\s*(<\/b>)/g, '$1$2$3')
    .replace(/<span>Annual cycle:/g, '<span>Annual:').replace(/<span>Minor annual cycle:/g, '<span>Minor:')
    .replace('</head>', layout + grid);
}

export function untranslatedText(value, allowed = ['Xuanji']) {
  let s = String(value ?? '');
  for (const x of allowed) s = s.replaceAll(x, '');
  return [...new Set(s.match(/[\p{Script=Han}][\p{Script=Han}\p{N}\s，。；：、（）「」【】·—～？！→×%+.-]{0,300}/gu) || [])];
}

// Website button names stay in Chinese on purpose (the Xuanji website is Chinese-only)
export const WEBSITE_BUTTONS = ['「宝殿」', '「我的档案」', '「时辰校准」', '「复制给AI」', '「我的关系（缘分合盘）」', '宝殿', '我的档案', '时辰校准', '复制给AI', '我的关系（缘分合盘）'];

// The builders print the exact Chinese strings still untranslated, so the AI knows which keys to add to `translations`
// A translations file may be the flat map or wrapped as {"translations": {...}} (the shape used inside report JSON); accept both
export function unwrapTranslations(value) {
  return value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 1 && value.translations && typeof value.translations === 'object' ? value.translations : value;
}

export function printMissing(error) {
  if (error?.message !== 'TRANSLATION_MISSING' || !error.missing?.length) return;
  const items = [...new Set(error.missing.flatMap((x) => x.split('\n')).map((x) => x.trim()).filter((x) => /[\p{Script=Han}]/u.test(x)))];
  console.error('TRANSLATION_MISSING_ITEMS ' + JSON.stringify(items.slice(0, 400)) + (items.length > 400 ? ` (+${items.length - 400} more after you add these)` : ''));
}

export function assertEnglish(value) {
  const missing = untranslatedText(value, ['Xuanji', ...WEBSITE_BUTTONS]);
  if (missing.length) { const error = Error('TRANSLATION_MISSING'); error.missing = missing; throw error; }
}

export const EN_COVER_POOL = {
  '甲': ['Rooted deeply, you grow into shelter for others.', 'Strong timber begins with patient roots.', 'Stand tall, grow steadily, and make room for life.'],
  '乙': ['Quiet resilience brings you back to growth.', 'You bend without breaking and rise without force.', 'Small leaves still carry the promise of spring.'],
  '丙': ['Your warmth makes the next step visible.', 'You arrive like daylight and give direction to others.', 'A clear light needs no announcement.'],
  '丁': ['A steady flame can illuminate a long-hidden room.', 'Your quiet light reveals what others miss.', 'You warm without burning and guide without glare.'],
  '戊': ['A mountain earns its height one layer at a time.', 'Your steadiness gives others somewhere to stand.', 'Grounded strength becomes a path for many.'],
  '己': ['Fertile ground helps life flourish without display.', 'Patient care turns small seeds into a harvest.', 'Your quiet support lets good things take root.'],
  '庚': ['A trusted edge is shaped through patient refinement.', 'Pressure reveals the strength already in you.', 'Tempered metal becomes both precise and reliable.'],
  '辛': ['Patient polishing reveals the value within the stone.', 'Precision and care turn refinement into quiet brilliance.', 'You do not need force to reveal your worth.'],
  '壬': ['Many currents become power when they find one direction.', 'You carry depth, movement, and room for possibility.', 'Like a river, you find a way without losing yourself.'],
  '癸': ['Gentle rain changes the ground without making noise.', 'Small drops, sustained with purpose, can shape stone.', 'Your quiet care reaches what force cannot.']
};
