import {SPEC,at,strings} from '../build_doc.mjs';
import {periods} from '../ziwei_doc.mjs';
import {untranslatedText,localizeText,ZIWEI_TERMS} from './localize.mjs';
import {isObj,words} from './rules.mjs';

const arr=(v)=>Array.isArray(v)?v:[];
const SYS4=['八字','星盘','印占','出厂底色'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const TOPICS={
  ming:{palace:'命宫',sections:['Core pattern','How you act','Relationships','Best use','Watch for']},
  fuqi:{palace:'夫妻',sections:['Who you may love','How you show up in relationships','Where friction arises']},
  caibo:{palace:'财帛',sections:['Where your money comes from','How you earn','Financial friction']}
};
const starList=(v)=>(Array.isArray(v)?v:String(v??'').split(/[、，,\s]+/)).map((s)=>String(s).trim()).filter(Boolean);

function checkZiweiEnglish(R,c){
  const bad=[],say=(cat,path)=>bad.push([cat,path]),T=TOPICS[R.topic];
  if(!T)return [['ZIWEI_TOPIC','topic']];
  const secs=arr(R.sections);
  if(secs.length!==T.sections.length||secs.some((s,i)=>s?.title!==T.sections[i]))say('ZIWEI_SECTIONS','sections');
  const P=Object.fromEntries(c.palaces.map((p)=>[p.name,p]));
  arr(R.years).forEach((y,i)=>{if(words(y)<90)say('LENGTH_SHORT',`years[${i+1}]`);});
  secs.forEach((s,i)=>{
    const ps=arr(s?.paras);
    if(ps.length<3||ps.length>5)say('ITEM_COUNT',`sections[${i+1}].paras`);
    if(words(ps.join(' '))<300)say('LENGTH_SHORT',`sections[${i+1}].paras`);
    const bs=arr(s?.basis);
    if(bs.length<1||bs.length>4)say('ITEM_COUNT',`sections[${i+1}].basis`);
    bs.forEach((b,j)=>{
      const p=P[b?.palace],ns=starList(b?.stars),stars=p?[...arr(p.major),...arr(p.minor),...arr(p.adjective)]:[];
      if(!p||!ns.length||ns.some((n)=>!stars.some((s2)=>s2.name===n)))say('ZIWEI_BASIS',`sections[${i+1}].basis[${j+1}]`);
    });
  });
  if(arr(R.years).length!==periods(c).length)say('ITEM_COUNT','years');
  const text=JSON.stringify({...R,translations:undefined});
  // English names as the Zi Wei pages print them (Tai Yang, Qi Sha, Huo Xing …) and transformations as "<star> Hua Lu"
  const zw=(x)=>localizeText(x,ZIWEI_TERMS);
  const ok=new Set([...c.sihua.map((x)=>zw(x.star+'化'+x.hua)),...periods(c).flatMap((p)=>p.hua.map((h)=>zw(h.star+'化'+h.hua)))]);
  const names=[...new Set(c.palaces.flatMap((p)=>[...arr(p.major),...arr(p.minor)].map((s)=>zw(s.name))))].sort((a,b)=>b.length-a.length);
  const bright=Object.fromEntries(c.palaces.flatMap((p)=>[...arr(p.major),...arr(p.minor)].map((s)=>[zw(s.name),zw(s.brightness||'')])));
  const N=names.map((x)=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  if(N){
    for(const m of text.matchAll(new RegExp(`(${N})\\s+Hua\\s+(Lu|Quan|Ke|Ji)`,'g')))if(!ok.has(`${m[1]} Hua ${m[2]}`)){say('ZIWEI_SIHUA','*');break;}
    for(const m of text.matchAll(new RegExp(`(${N})\\s*\\((Domicile|Exalted|Supported|Favored|Neutral|Weakened|Fall)\\)`,'g')))if(bright[m[1]]!==m[2]){say('ZIWEI_BRIGHTNESS','*');break;}
  }
  return bad;
}

export function checkEnglishDoc(kind,{report:R,profile,year:Y,view,hits,ziwei}={}){
  const bad=[],say=(cat,path)=>bad.push([cat,path]);
  if(!['year','fenshu','ziwei'].includes(kind))return [['KIND','kind']];
  if(!isObj(R)||R.schema!==`xuanji.${kind}_report/0.1`)return [['REPORT_SCHEMA','schema']];
  const S=SPEC[kind];
  for(const p of S.need){const v=at(R,p);if(!v.length||v.some(([,x])=>x===''||(Array.isArray(x)&&!x.length)||(isObj(x)&&!Object.keys(x).length)))say('REQUIRED_FIELD',p);}
  for(const [p,[lo,hi]] of Object.entries(S.count)){const v=at(R,p)[0]?.[1];if(Array.isArray(v)&&(v.length<lo||v.length>hi))say('ITEM_COUNT',p);}
  for(const [p,m] of Object.entries(S.max))for(const [w,v] of at(R,p))if(typeof v==='string'&&[...v.replaceAll('**','').replace(/\s/g,'')].length>((p==='cover.stamp'||p==='keyword')?16:m*3))say('LENGTH_LIMIT',w);
  const all=strings({...R,translations:undefined}).filter(([p])=>!/basis\[\d+\]\.(palace|stars)/.test(p)&&!/\.(sys|tag)(\[\d+\])?$/.test(p));
  for(const [w,v] of all){
    if([...v.replace(/\s/g,'')].length>1400)say('LENGTH_LIMIT',w);
    if(/<[a-z/!]/i.test(v))say('NO_HTML',w);
    if(/%|％|\bMBTI\b|\baccuracy rate\b|\bhit rate\b|\bprobability\b|【|】/i.test(v))say('BANNED_WORD',w);
    if(untranslatedText(v).length)say('NON_ENGLISH',w);
  }
  if(isObj(R.translations)){
    for(const [k,v] of Object.entries(R.translations))if(typeof v!=='string'||!v.trim()||untranslatedText(v).length)say('TRANSLATION_INVALID',`translations.${k.slice(0,12)}`);
  }else if(R.translations!==undefined)say('TRANSLATION_INVALID','translations');
  const seen=isObj(R.cover)?(Array.isArray(R.cover.seen)?R.cover.seen.join('\n'):R.cover.seen):undefined;
  if(typeof seen==='string'){
    const lines=seen.split('\n').map((s)=>s.trim()).filter(Boolean);
    if(lines.length!==3||words(lines[1])<8||words(lines[1])>24)say('COVER_LINES','cover.seen');
    if(/\b(House|Decade cycle|Annual cycle|Authority|Challenge|Direct wealth|Indirect wealth|Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune|Pluto|Ascendant|Midheaven|Aspect|Hua Lu|Hua Quan|Hua Ke|Hua Ji)\b/i.test(seen))say('COVER_TERMS','cover.seen');
  }
  const text=all.map(([,v])=>v).join('\n'),MBTI=/(?<![A-Z])[EI][NS][TF][JP](?![A-Z])/g;
  const persona=profile?.method?.persona;
  if(persona){
    const ok=new Set([persona.base?.type,...arr(persona.rebirth).map((r)=>r.type),profile.astro_mbti?.base_type].filter(Boolean));
    for(const m of text.matchAll(MBTI))if(!ok.has(m[0])){say('PERSONA_TYPE','*');break;}
  }
  if(profile&&profile.vedic?.status!=='ok')for(const p of ['four.印占','systems.印占','matrix.cells.印占'])if(at(R,p).length)say('VEDIC_WITHOUT_TIME',p);
  if(isObj(R.plan)){
    const marks=[...at(R.plan,'graph.left[].step'),...at(R.plan,'graph.right.top.step'),...at(R.plan,'graph.right.bottom.step'),...at(R.plan,'graph.merge.step'),...at(R.plan,'graph.base.step'),...at(R.plan,'ladder[].step'),...at(R.plan,'side.step')].map(([,v])=>String(v));
    const total=arr(R.plan.steps).length;
    if(new Set(marks).size!==marks.length||marks.some((m)=>!/^\d+$/.test(m)||+m<1||+m>total))say('STEP_MARKS','plan');
  }
  if(kind==='year'){
    if(!isObj(Y)||Y.schema!=='xuanji.year/0.1'||!arr(Y.bazi?.months).length)say('YEAR_INVALID','year');
    if(!isObj(view)||view.schema!=='xuanji.view/0.1'||view.kind!=='year')say('VIEW_INVALID','view');
    else{
      if(R.year!==Y?.year||view.year!==Y?.year)say('VIEW_MISMATCH','year');
      const mo=view.key?.month?+view.key.month.slice(5,7):null;
      if(mo&&typeof R.glance?.key_month_label==='string'&&!R.glance.key_month_label.includes(MONTHS[mo-1]))say('VIEW_MISMATCH','glance.key_month_label');
    }
    if(!profile)say('PROFILE_INVALID','profile');
  }
  if(kind==='fenshu'){
    if(!isObj(view)||view.schema!=='xuanji.view/0.1'||view.kind!=='fenshu')say('VIEW_INVALID','view');
    else if(view.key_window?.year){const xj=`${R.xuanji?.big??''}${R.xuanji?.para??''}`;if(!xj.includes(String(view.key_window.year)))say('VIEW_MISMATCH','xuanji');}
    if(!profile)say('PROFILE_INVALID','profile');
    for(const k of SYS4){const c=R.matrix?.cells?.[k];if(c===undefined)continue;if(!Array.isArray(c)||c.length!==3)say('ITEM_COUNT',`matrix.cells.${k}`);else c.forEach((v,i)=>{const seg=String(v).split('/');if(seg.length>3||seg.some((s)=>words(s)>8))say('LENGTH_LIMIT',`matrix.cells.${k}[${i+1}]`);});}
    const ids=new Set(arr(hits?.items).map((h)=>h.id));
    if(hits!=null&&(hits.schema!=='xuanji.hits/0.1'||!Array.isArray(hits.items)||hits.items.some((h)=>!isObj(h)||!/^[a-z0-9-]{1,32}$/.test(h.id)||typeof h.said!=='string'||!h.said||h.said.length>600)))say('HITS_INVALID','hits');
    arr(R.check).forEach((c,i)=>{if(c?.hit_id!==undefined&&!ids.has(c.hit_id))say('HIT_UNKNOWN',`check[${i+1}].hit_id`);if(c?.hit_id===undefined&&!c?.msg)say('REQUIRED_FIELD',`check[${i+1}].msg`);});
  }
  if(kind==='ziwei'){
    if(!ziwei?.chart)say('ZIWEI_INVALID','ziwei');else for(const b of checkZiweiEnglish(R,ziwei.chart))say(...b);
  }
  return [...new Map(bad.map((x)=>[x.join(':'),x])).values()];
}
