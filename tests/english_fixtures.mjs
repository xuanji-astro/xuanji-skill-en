import {EN_COVER_POOL,localizeText,untranslatedText} from '../scripts/en/localize.mjs';

// Reviewed English translations for the Chinese source strings the fixtures embed into built reports.
// Anything missing here falls back to the synthetic placeholder below, which the no-Synthetic guard
// test in english.test.mjs rejects — so every new fixture string must get a real translation here.
const FIXTURE_TRANSLATIONS = {
  '剑锋金': 'Sword-Edge Metal', '德秀贵人': 'Virtue and Grace benefactor', '羊刃': 'Yang Blade',
  '石榴木': 'Pomegranate Wood', '国印贵人': 'State Seal benefactor', '词馆': 'Hall of Letters',
  '驿马': 'Travel Horse', '学堂': 'Academy', '路旁土': 'Roadside Earth', '童子煞': 'Child Servant marker',
  '桃花': 'Peach Blossom', '勾绞煞': 'Hook and Twist marker', '披麻': 'Mourning Clothes marker',
  '白蜡金': 'White Wax Metal', '相持': 'Mutually holding', '扶身': 'Supporting the self',
  '建禄格': 'Establishment structure', '破格': 'Structure broken',
  '辛是破格之神': 'Xin is the structure-breaking element', '合化': 'Combination and transformation',
  '牵绊': 'Entanglement', '点燃': 'Ignited', '酉刑运支酉': 'You clashes with the cycle branch You',
  '戊被癸合住': 'Wu is bound by combination with Gui', '子破运支酉': 'Zi breaks the cycle branch You',
  '喜损': 'Favorable element harmed', '寅冲提纲申': 'Yin clashes with the month-command Shen',
  '庚是破格之神': 'Geng is the structure-breaking element', '子冲运支午': 'Zi clashes with the cycle branch Wu',
  '寅冲原局申': 'Yin clashes with the natal Shen', '原局': 'Natal chart', '卯破运支午': 'Mao breaks the cycle branch Wu',
  '卯冲原局酉': 'Mao clashes with the natal You', '午刑运支午': 'Wu clashes with the cycle branch Wu',
  '戌刑运支未': 'Xu clashes with the cycle branch Wei', '丑冲运支未': 'Chou clashes with the cycle branch Wei',
  '申是破格之神': 'Shen is the structure-breaking element', '寅冲运支申': 'Yin clashes with the cycle branch Shen',
  '定罪': 'Verdict', '丙被辛合住': 'Bing is bound by combination with Xin', '喜被克': 'Favorable element controlled',
  '丁被癸克': 'Ding is controlled by Gui', '庚日申月丁甲丙先庚规则': 'Geng day, Shen month: Ding-Jia-Bing before Geng rule',
  '推法': 'Derivation', '建禄月劫': 'Establishment with month Rob Wealth',
  '建禄月劫取用': 'Element selection for Establishment with Rob Wealth', '酉是破格之神': 'You is the structure-breaking element',
  '囚': 'Trapped', '休': 'Resting', '艮': 'Gen (Keeping Still)', '金舆': 'Golden Carriage',
  '元辰': 'Yuanchen marker', '飞刃': 'Flying Blade', '血刃': 'Blood Blade', '流霞': 'Flowing Rosy Clouds',
  '天医': 'Heavenly Doctor', '红艳煞': 'Red Charm marker', '极强型': 'Extremely strong type',
  '情感': 'Emotion', '魄力': 'Drive', '慧根': 'Insight', '成就': 'Achievement', '考验': 'Trial',
  '六厄': 'Six Adversities marker', '矿石钢铁': 'Ore and steel', '排盘引擎': 'Chart engine', '新派': 'New school',
  '一致': 'Agree', '职场': 'Workplace', '工作': 'Work', '名分和认可': 'Title and recognition',
  '扶': 'Support', '背离': 'Divergence', '守成蓄力': 'Hold and conserve', '静待其时': 'Wait for the right time',
  '稳扎稳打': 'Steady and sure', '小步向前': 'Small steps forward', '财禄丰盈': 'Wealth and bounty',
  '稳步登高': 'Climbing steadily', '渐入佳境': 'Better by stages', '蓄势积能': 'Gathering momentum',
  '厚植根基': 'Deepening the roots', '春风得意': 'Spring-wind success', '取舍有度': 'Choose with measure',
  '自在随缘': 'At ease with what comes', '当放则放': 'Let go when it is time', '精进不休': 'Relentless refinement',
  '思稳行正': 'Think steady, act right', '慢行看路': 'Slow down and watch the road', '少即是多': 'Less is more',
  '站在金字塔尖俯瞰的硬核大佬': 'A hardcore veteran looking down from the top of the pyramid',
  '翰苑藏书 文采天成': 'A library among the stars; literary grace inborn',
  '红鸾星动 良缘自至': 'The Red Phoenix stirs; a good match arrives on its own',
  '禄位随身 衣食丰足': 'The Emolument star at your side; food and clothing secured',
  '传媒': 'Media', '演艺': 'Performing arts', '内容创作': 'Content creation', '能源': 'Energy',
  '餐饮': 'Food and beverage', '美妆': 'Beauty and cosmetics', '赤红': 'Crimson', '深蓝': 'Deep blue',
  '逆风': 'Headwind', '劫财当头': 'Rob Wealth overhead', '平稳': 'Steady', '偏紧': 'Tight',
  '比肩当头': 'Peer overhead', '顺风': 'Tailwind', '默认': 'Default',
  '越难越来劲': 'The harder it gets, the more energized', '当下的感觉': 'The feeling of the moment',
  '以前的经验': 'Past experience', '用完要一个人慢慢回血': 'Drained, needs quiet time alone to recover',
  '想太多': 'Overthinking', '太保守': 'Too cautious', '太纠结': 'Too torn', '太着急': 'Too rushed',
  '太较真': 'Too exacting', '真感兴趣才去争': 'Only competes when truly interested',
  '先掂量稳不稳': 'First checks whether it is stable', '一定要拿下': 'Must win it',
  '初恋': 'First love', '遇到正缘': 'Met the right person', '订婚': 'Engagement', '结婚': 'Marriage',
  '冷战': 'Cold war in a relationship', '分手': 'Breakup', '离婚': 'Divorce', '复合': 'Reconciliation',
  '被骗': 'Deceived', '找到工作': 'Found a job', '升职': 'Promotion', '降职': 'Demotion',
  '跳槽': 'Changed jobs', '创业': 'Started a business', '公司倒闭': 'Company went under', '失业': 'Lost a job',
  '转行': 'Changed careers', '第一桶金': 'First pot of gold', '投资赚钱': 'Profitable investment',
  '买房': 'Bought a home', '买车': 'Bought a car', '投资亏损': 'Investment loss', '负债': 'Went into debt',
  '破产': 'Bankruptcy', '考研': 'Graduate-school entrance exam', '留学': 'Studied abroad',
  '休学': 'Took leave from school', '考试受阻': 'Exam setback', '考证': 'Earned a certification',
  '获奖': 'Received an award', '意外受伤': 'Accidental injury', '心理困扰': 'Psychological distress',
  '减肥成功': 'Successful weight loss', '亲人离世': 'Loss of a family member',
  '安家置业': 'Settled down and bought property', '搬家移民': 'Moved or emigrated',
  '家道中落': 'Family fortunes declined', '家庭变故': 'Family upheaval',
  '续宫': 'Succedent house', '果宫': 'Cadent house', '迷雾': 'Mist', '压力': 'Pressure',
  '进宫': 'Entering a house', '事业认可': 'Career recognition', '下降': 'Descendant', '全局': 'Whole chart',
  '木星回归': 'Jupiter return', '重塑': 'Reshaping', '二次引动原局午': 'Second activation of the natal Wu',
  '月干透正官': 'Month stem reveals Direct Officer', '官非': 'Legal trouble',
  '二次引动原局巳': 'Second activation of the natal Si', '月干透伤官': 'Month stem reveals Hurting Officer',
  '交点回归': 'Nodal return', '土星回归': 'Saturn return', '凯龙回归': 'Chiron return',
  '流年害年柱酉': 'The annual year harms the year-pillar You', '流年害月柱申': 'The annual year harms the month-pillar Shen',
  '流年害时柱巳': 'The annual year harms the hour-pillar Si',
  '流年冲走时柱配偶星的根': 'The annual year clashes away the spouse-star root in the hour pillar',
  '流年害日柱午': 'The annual year harms the day-pillar Wu', '木星进5宫': 'Jupiter enters the 5th house',
  '社交': 'Social life', '学习与成长': 'Learning and growth', '年支': 'Year branch', '月支': 'Month branch',
  '同伴': 'Companions', '钱外流': 'Money flowing out', '表达作品': 'Expression and output', '害': 'Harm',
  '时支': 'Hour branch', '伏吟': 'Fu Yin (repetition)', '文书学习': 'Documents and study',
  '二次引动原局壬': 'Second activation of the natal Ren', '月干透偏财': 'Month stem reveals Indirect Wealth',
  '月干透正财': 'Month stem reveals Direct Wealth', '家庭居所': 'Home and residence', '突变': 'Sudden change',
  '日食': 'Solar eclipse', '日环食': 'Annular solar eclipse', '月食': 'Lunar eclipse',
  '半影月食': 'Penumbral lunar eclipse', '日全食': 'Total solar eclipse', '月偏食': 'Partial lunar eclipse',
  '一九九〇年六月廿七': '27th day of the 6th lunar month, 1990',
  '庚午年六月廿七 辰时': 'Gengwu year, 6th lunar month 27, Chen hour',
  '土五局': 'Earth Five Bureau', '冬月': '11th lunar month', '腊月': '12th lunar month',
  '庚金申月，先丁次甲，丙火为佐': 'For a Geng day master born in a Shen month: Ding first, then Jia, with Bing as support',
  '另取透出的食伤（癸）为用，向伤官格上靠': 'Instead take the revealed Output star (Gui) as the useful element, leaning toward a Hurting Officer structure',
  '粗糙里藏着硬气，越炼越成器': 'Rough on the outside, hard at the core — the more it is tempered, the more it becomes',
  '有庚才华溢，立业建大功': 'With Geng, talent overflows; great work is built from the ground up',
  '靠别人搭台，还是自己打地基？你是后者——手里有本事、脚下有根基，功业自己一砖一瓦砌。': "Borrow someone else's stage or lay your own foundation? You are the latter — skill in hand, ground underfoot, building your work brick by brick.",
  '月令相持：出生的季节不帮也不压': 'Month command neutral: the birth season neither helps nor presses',
  '通根强：地支里有稳的根': 'Strong roots: steady support in the branches',
  '得势：其余各柱多数站你这边': 'In strength: most of the other pillars stand with you',
  '月令、通根、得势三项合看（七档）': 'Month command, rooting, and strength read together (seven grades)',
  '得令 5.7、长生 1、得地 3.6、天干得势 1.5': 'Season 5.7, growth stage 1, ground 3.6, stem support 1.5',
  '月令申（金）生扶日主庚（金）；月令被午克，伤 1 次；再有月干、时干生扶': 'Month branch Shen (Metal) supports the Geng (Metal) day master; the month is controlled by Wu, one hit; the month and hour stems also support',
  '贵人运在线，关键时刻有人拉一把': 'Benefactor luck is on; someone pulls you up at the critical moment',
  '有才且够用，越用越灵光': 'Talent, enough of it, and it sharpens with use',
  '缘分不缺，缺的是你点头': 'No shortage of chances; what is missing is your yes',
  '韧劲在攒，攒够了就扛得起事': 'Resilience is accumulating; once it is there, you can carry weight',
  '灵性有存货，独处时发芽': 'Inspiration in reserve; it sprouts in solitude',
  '老天爷基本不找你麻烦，安心': 'Heaven mostly leaves you alone; rest easy',
  '按生年纳音查出的「词馆」位正落在你盘里，古人把它当命里的翰苑，主文思细腻、下笔有彩。': 'The Hall of Letters position, read from your birth-year element, sits right in your chart; the ancients treated it as an inborn library, granting fine perception and a gifted pen.',
  '按生年生肖查出的姻缘星，你命里正好带着，古人视它为正缘与婚姻的喜兆。': 'The marriage star read from your birth-year sign is right there in your chart; the ancients saw it as a joyful sign of true union and marriage.',
  '你的日主在自己的「禄位」上扎了根，古人把它当俸禄之星，主衣食有着、底气足。': 'Your day master is rooted in its own Emolument seat; the ancients called it the salary star, promising provision and confidence.',
  '女命以官杀为夫，克日主金者为火': 'For a female chart the Officer stars signify the husband; what controls the Metal day master is Fire',
  '你一开口，人心就跟着走——你是天生的统帅。': 'The moment you speak, people follow — you are a born commander.',
  '洞察·谋长远（一眼看到事情会走向哪）': 'Insight and foresight (seeing where things are heading at a glance)',
  '表现、带动、活在当下时——把场子点亮': 'When expressing, energizing, and living in the moment — lighting up the room',
  '应变、谈判、抓机会时——在变局里快准狠拿下': 'When adapting, negotiating, and seizing chances — striking fast and true in shifting ground',
  '2016 年我换了城市，开始学剪辑。': 'In 2016 I moved to a new city and started learning video editing.'
};

export function enWords(count,label='grounded'){
  const words=['clear','steady','useful','grounded','specific','calm','practical','honest','patient','direct','kind','focused'];
  return Array.from({length:count},(_,i)=>words[(i+label.length)%words.length]).join(' ')+' ';
}

export function sourceTranslations(...values){
  const translations={};
  const walk=(v,path='')=>{
    if(/^(birth|bazi\.input|bazi\.version\.config)(\.|$)/.test(path))return;
    if(typeof v==='string'&&/[\p{Script=Han}]/u.test(v)&&untranslatedText(localizeText(v)).length)translations[v]=FIXTURE_TRANSLATIONS[v]||`Synthetic English rendering: ${v.replace(/[\p{Script=Han}]/gu,'').replace(/\s+/g,' ').trim()||'chart statement'}`;
    else if(Array.isArray(v))v.forEach((x,i)=>walk(x,`${path}[${i}]`));
    else if(v&&typeof v==='object')Object.entries(v).forEach(([k,x])=>walk(x,path?`${path}.${k}`:k));
  };
  values.forEach((v)=>walk(v));return translations;
}

export function personalReport(prof){
  const year=new Date().getFullYear(),section=()=>({title:'A specific pattern in daily life',body:enWords(240)});
  const chapters=Object.fromEntries(['career','wealth','study','love','family','social','health','growth'].map((k)=>[k,{brief:k==='growth'?'A central life lesson becomes usable through practice.':'A clear direction emerges from the chart.',sections:[section(),section()]}]));
  for(const k of ['career','love','wealth']){
    chapters[k].sections=[section(['BaZi·Day Branch','Western astrology·Venus']),section(),section()];
    chapters[k].refs=['BaZi·Day Branch','Western astrology·Venus'];
  }
  chapters.career.question='You may recognize a familiar pause before choosing visibility.';
  chapters.career.gold='Your clearest direction grows when your gifts serve a real purpose.';
  chapters.career.warm='You do not need to turn every difficulty into a verdict about yourself.';
  const planets=Object.fromEntries(['太阳','月亮','水星','金星','火星','木星','土星','天王','海王','冥王'].map((p)=>[p,{role:'A distinct function in the chart',p1:enWords(120),p2:enWords(120),p3:enWords(120)}]));
  return {
    schema:'xuanji.report/0.5',name:null,translations:sourceTranslations(prof),
    cover:{seen:[EN_COVER_POOL[prof.method.bazi.day_master.gan][0],'Clear insight becomes practical when you share it with other people.','Your natural presence helps others gather around a shared purpose.'].join('\n'),evidence:'BaZi Day Master, Western Venus and Sun, Persona Fe and Ni.',support:['Western astrology','BaZi','Persona']},
    progress:Array.from({length:3},()=>({state:'Confirmed',item:'A chart statement the user confirmed in conversation.'})),hits:[],misses:[],persona_feedback:[],
    crosscheck:[{theme:'Independent direction',systems:['BaZi','Western astrology'],note:enWords(35)},{theme:'Warm leadership',systems:['Western astrology','Persona'],note:enWords(35)}],
    skeleton:{question:'You may look capable outside while still needing a quieter inner answer.',layers:{outer:{title:'The visible approach',body:enWords(120)},middle:{title:'The driving fire',body:enWords(120)},inner:{title:'The private core',body:enWords(120)}},bazi:enWords(125),persona:enWords(110),oneline:'Your structure becomes clearest when insight and care move together.',refs:['Western astrology·Sun','BaZi·Day Master','Persona·Fe']},
    gifts:{intro:enWords(45),items:[{title:'Seeing the pattern',body:enWords(100),refs:['Western astrology·Sun']},{title:'Building trust',body:enWords(100),refs:['Persona·Fe']},{title:'Turning vision into form',body:enWords(100),refs:['BaZi·Day Branch']}],oneline:'Your gifts matter most when they become something another person can use.'},
    focus:['career','love','wealth'],chapters,
    years:{theme:'A year of deliberate movement',intro:enWords(100),forces:[{title:'Visibility and responsibility',body:enWords(100)}],windows:Array.from({length:4},()=>({when:'March–April 2027',area:'Career',title:'A practical opening',body:enWords(45)})),calendar:Array.from({length:3},(_,i)=>({span:String(year+i),phase:'Building',title:'A year of concrete development',body:enWords(50),areas:[{area:'Career',text:enWords(25)},{area:'Learning',text:enWords(25)}],first_half:enWords(25),second_half:enWords(25),do:'Keep one clear priority.',avoid:'Do not add commitments merely to prove capacity.',basis:'BaZi and Western timing fields.'})),decade:Array.from({length:7},(_,i)=>({span:String(year+3+i),phase:'Integration',title:'Consolidating the new direction',body:enWords(75),basis:'Returned annual cycle fields.'})),life:Array.from({length:6},()=>({span:'A returned decade-cycle interval',title:'A distinct stage of development',body:enWords(45)})),lesson:{question:'You may need to release an old obligation before accepting a new opportunity.',body:enWords(130),quote:'Growth becomes lighter when responsibility has a boundary.'}},
    closing:enWords(60),audit:{planets,aspects:Array.from({length:3},()=>({aspect:'Sun square Pluto',body:enWords(45)}))},strength_check:null,open_question:'',next_questions:['What should I prioritize in my career next?','How can I communicate this relationship boundary?','Which financial commitment needs a clearer limit?','What would support my next learning goal?'],basis:{confidence:[{level:'High',item:'Core career pattern',why:'Several returned chart structures converge.'}],counter:[],differences:[],notes:''}
  };
}

const KEEP=new Set(['schema','type','kind','source','sys','color','level','step','hit_id','index','after','month','topic','tag','status']);
const CANONICAL_PATH=/basis\[\d+\]\.(palace|stars)/;
function englishValue(value,key,path,view){
  if(!/[\p{Script=Han}]/u.test(value))return value;
  if(KEEP.has(key)||CANONICAL_PATH.test(path))return value;
  if(path==='cover.seen')return 'A steady beginning creates room for growth.\nClear insight becomes practical when you share it with other people.\nYour natural presence helps others gather around a shared purpose.';
  if(path==='cover.stamp'||path==='keyword')return 'Harvest';
  if(path==='glance.key_month_label'&&view?.key?.month)return `${['January','February','March','April','May','June','July','August','September','October','November','December'][+view.key.month.slice(5,7)-1]} ${view.key.month.slice(0,4)}`;
  if((path==='xuanji.big'||path==='xuanji.para')&&view?.key_window?.year)return `The key year is ${view.key_window.year}, with a clear change in emphasis.`;
  if(key==='when')return localizeText(value);
  if(/^four\.[^.]+\.text$/.test(path))return 'Clear annual rhythm';
  if(/^four\.[^.]+\.em$/.test(path))return 'Key period';
  if(path.startsWith('matrix.rows'))return ['Talent','Return','Timing'][+path.match(/\[(\d+)\]/)?.[1]-1]||'Theme';
  if(path.startsWith('matrix.cells'))return 'Clear signal/Strong support';
  if(key==='verdict')return 'Supportive';
  if(key==='seen'&&Array.isArray(value))return value;
  if(path.startsWith('next_questions'))return 'What should I pay attention to next in this area?';
  if(path==='loop.back_msg')return 'Tell Xuanji when this event happens.';
  if(key==='msg')return 'Return to the conversation and compare this event.';
  if(key==='title')return path.includes('plan.')?'Clear step':'Clear theme';
  if(key==='sub')return 'A concise supporting note';
  if(key==='paras')return enWords(105);
  if(path.startsWith('years['))return enWords(100);
  if(key==='body'||key==='text'||key==='note'||key==='advice'||key==='summary'||key==='para'||key==='lead')return enWords(65);
  return 'A clear and practical English statement grounded in the returned chart data.';
}

export function englishDocFixture(source,view){
  const walk=(v,key='',path='')=>{
    if(typeof v==='string')return englishValue(v,key,path,view);
    if(Array.isArray(v))return v.map((x,i)=>walk(x,key,`${path}[${i+1}]`));
    if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x,k,path?`${path}.${k}`:k)]));
    return v;
  };
  const out=walk(source);
  if(out.schema==='xuanji.ziwei_report/0.1'){
    const titles={ming:['Core pattern','How you act','Relationships','Best use','Watch for'],fuqi:['Who you may love','How you show up in relationships','Where friction arises'],caibo:['Where your money comes from','How you earn','Financial friction']};
    out.sections.forEach((s,i)=>s.title=titles[out.topic][i]);
  }
  out.translations={};
  return out;
}
