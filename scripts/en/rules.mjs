import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {EN_COVER_POOL,untranslatedText,WEBSITE_BUTTONS} from './localize.mjs';

const HERE=dirname(fileURLToPath(import.meta.url));
export const RULES=JSON.parse(readFileSync(join(HERE,'..','report_rules.json'),'utf8'));
export const isObj=(v)=>v&&typeof v==='object'&&!Array.isArray(v);
export const words=(v)=>String(v??'').replaceAll('**','').trim().split(/\s+/).filter(Boolean).length;
export const chars=(v)=>[...String(v??'').replaceAll('**','')].length;

export function collect(obj,path){
  let out=[['',obj]];
  for(const part of path.split('.')){
    const many=part.endsWith('[]'),key=many?part.slice(0,-2):part,next=[];
    for(const [where,o] of out){
      if(key==='*'){if(isObj(o))for(const [k,v] of Object.entries(o))next.push([`${where}.${k}`.replace(/^\./,''),v]);continue;}
      const v=isObj(o)?o[key]:undefined,w=`${where}.${key}`.replace(/^\./,'');
      if(many){if(Array.isArray(v))v.forEach((x,i)=>next.push([`${w}[${i+1}]`,x]));}
      else if(v!==undefined&&v!==null)next.push([w,v]);
    }
    out=next;
  }
  return out;
}

const add=(bad,code,path)=>bad.push([code,path]);
const SUPPORT=['BaZi','Western astrology','Persona'];
const STATES=['Confirmed','To be confirmed','Watch and review'];
const FEEDBACK=['Accurate','Partly accurate'];
const LEVELS=['High','Medium','Uncertain'];
const PLANETS=['太阳','月亮','水星','金星','火星','木星','土星','天王','海王','冥王'];
const INTERNAL_TEXT=[/^translations(\.|$)/,/^persona_feedback\[\d+\]\.statement$/,/gan_zhi$/];

function manuscriptStrings(rep){
  const out=[];
  const walk=(v,path='')=>{
    if(INTERNAL_TEXT.some((re)=>re.test(path)))return;
    if(typeof v==='string')out.push([path,v]);
    else if(Array.isArray(v))v.forEach((x,i)=>walk(x,`${path}[${i+1}]`));
    else if(isObj(v))for(const [k,x] of Object.entries(v))walk(x,path?`${path}.${k}`:k);
  };
  walk(rep);return out;
}

export function deniedYearErrorsEn(rep){
  const bad=[];
  if(!Array.isArray(rep.misses))return [['DENIED_YEAR','misses']];
  const years=[];
  rep.misses.forEach((x,i)=>{
    if(!isObj(x)||Object.keys(x).some((k)=>!['year','area'].includes(k))||!Number.isInteger(x.year)||x.year<1900||x.year>=new Date().getFullYear()||(x.area!==undefined&&typeof x.area!=='string'))add(bad,'DENIED_YEAR',`misses[${i+1}]`);
    else years.push(x.year);
  });
  const hitText=JSON.stringify(rep.hits??[]);
  const {basis,progress,misses,hits,translations,...body}=rep,text=JSON.stringify(body);
  for(const y of new Set(years)){
    if(hitText.includes(String(y)))continue;
    if(new RegExp(`(?<![\\d–—~～-])${y}(?!\\d|\\s*[–—~～-]\\s*\\d)`).test(text))add(bad,'DENIED_YEAR','*');
  }
  return bad;
}

export function checkEnglishBrand(rep,prof){
  const bad=[],hasWest=!!prof.western?.data,get=(p)=>collect(rep,p).map(([,v])=>v);
  if(!isObj(rep)||rep.schema!==RULES.schema)return [['REPORT_SCHEMA','schema']];
  for(const [path,lim] of Object.entries(RULES.limits))for(const [where,v] of collect(rep,path))if(typeof v==='string'&&chars(v)>lim*4)add(bad,'LENGTH_LIMIT',where);
  for(const [path,lo] of Object.entries(RULES.mins??{})){
    if(path.startsWith('_'))continue;
    for(const [where,v] of collect(rep,path))if(typeof v==='string'&&v.trim()&&words(v)<Math.ceil(lo*.6))add(bad,'LENGTH_SHORT',where);
  }
  const {translations,...counted}=rep,total=words(JSON.stringify(counted)),minimum=hasWest?9000:6000;
  if(total<minimum)add(bad,'LENGTH_SHORT','*');
  for(const [path,[lo,hi]] of Object.entries(RULES.counts)){
    if(path==='crosscheck'&&!hasWest)continue;
    const found=collect(rep,path);
    if(!found.length&&lo>0&&!path.includes('*'))add(bad,'ITEM_COUNT',path);
    for(const [where,v] of found){const k=Array.isArray(v)?v.length:-1;if(k<lo||k>hi)add(bad,'ITEM_COUNT',where||path);}
  }
  const need=(path)=>{if(!get(path).some((v)=>typeof v==='string'&&v.trim()))add(bad,'REQUIRED_FIELD',path);};
  for(const p of ['cover.seen','skeleton.question','skeleton.oneline','skeleton.bazi','gifts.oneline','years.theme','years.lesson.question','years.lesson.body','closing'])need(p);
  const support=rep.cover?.support??[];
  if(SUPPORT.some((s)=>!support.includes(s))||support.some((s)=>!SUPPORT.includes(s)))add(bad,'SYSTEM_COVERAGE','cover.support');
  const lines=String(rep.cover?.seen??'').split('\n').map((x)=>x.trim()).filter(Boolean);
  if(lines.length!==3)add(bad,'COVER_LINES','cover.seen');
  else{
    const gan=prof.method?.bazi?.day_master?.gan,pool=EN_COVER_POOL[gan];
    if(pool&&!pool.includes(lines[0]))add(bad,'COVER_POOL','cover.seen');
    if(words(lines[1])<8||words(lines[1])>24)add(bad,'COVER_LINES','cover.seen');
    if(words(lines[2])<3||words(lines[2])>24)add(bad,'COVER_LINES','cover.seen');
  }
  (rep.progress??[]).forEach((p,i)=>{if(!STATES.includes(p.state))add(bad,'FIELD_OR_STRUCTURE',`progress[${i+1}].state`);});
  (rep.hits??[]).forEach((x,i)=>{if(!FEEDBACK.includes(x.feedback))add(bad,'FIELD_OR_STRUCTURE',`hits[${i+1}].feedback`);});
  const feedback=rep.persona_feedback;
  if(feedback!==undefined){
    if(!Array.isArray(feedback)||feedback.length>3)add(bad,'FIELD_OR_STRUCTURE','persona_feedback');
    else{
      const seen=new Set();
      feedback.forEach((x,i)=>{
        if(!isObj(x)||Object.keys(x).some((k)=>!['target','feedback','statement'].includes(k))||!['base','rebirth0','rebirth1'].includes(x.target)||!['Not like me','Partly like me'].includes(x.feedback)||typeof x.statement!=='string'||seen.has(x.target)){add(bad,'FIELD_OR_STRUCTURE',`persona_feedback[${i+1}]`);return;}
        seen.add(x.target);
        const persona=prof.method?.persona,original=x.target==='base'?persona?.base?.line:persona?.rebirth?.[Number(x.target.slice(-1))]?.scene;
        if(x.statement!==original)add(bad,'PERSONA_FEEDBACK',`persona_feedback[${i+1}].statement`);
      });
    }
  }
  const chapters=rep.chapters??{},focus=rep.focus??[],FR=RULES.focus_rules;
  if(focus.length!==3||new Set(focus).size!==3||focus.some((k)=>!RULES.chapters.includes(k)))add(bad,'FOCUS_COUNT','focus');
  const sysOf=(refs)=>(Array.isArray(refs)?refs:[]).map((r)=>String(r).split('·')[0]);
  const needSys=hasWest?SUPPORT:SUPPORT.filter((x)=>x!=='Western astrology');
  const giftSys=new Set(collect(rep,'gifts.items[].refs').flatMap(([,v])=>sysOf(v)));
  if(needSys.some((s)=>!giftSys.has(s)))add(bad,'SYSTEM_COVERAGE','gifts.items.refs');
  const focusSys=new Set(focus.flatMap((c)=>sysOf(chapters[c]?.refs)));
  if(needSys.filter((x)=>x!=='Persona').some((s)=>!focusSys.has(s)))add(bad,'SYSTEM_COVERAGE','focus.refs');
  for(const c of RULES.chapters){
    const ch=chapters[c]??{},count=(ch.sections??[]).length;
    (ch.sections??[]).forEach((s,i)=>{if(!isObj(s)||Object.keys(s).some((k)=>!['title','body'].includes(k)))add(bad,'FIELD_OR_STRUCTURE',`chapters.${c}.sections[${i+1}]`);});
    const range=focus.includes(c)?FR.focus_sections:FR.brief_sections;
    if(count<range[0]||count>range[1])add(bad,'ITEM_COUNT',`chapters.${c}.sections`);
    if(!focus.includes(c)&&!ch.brief)add(bad,'REQUIRED_FIELD',`chapters.${c}.brief`);
  }
  for(const [field,key] of [['question','question_total'],['gold','gold_total'],['warm','warm_total']]){
    const count=focus.filter((c)=>chapters[c]?.[field]).length,[lo,hi]=FR[key];
    if(count<lo||count>hi)add(bad,'ITEM_COUNT',`focus.${field}`);
  }
  const growth=chapters.growth??{};
  if(focus.includes('growth')&&!(growth.sections??[]).some((x)=>/lesson/i.test(x.title??'')))add(bad,'FIELD_OR_STRUCTURE','chapters.growth.sections');
  if(!focus.includes('growth')&&chapters.growth&&!/lesson/i.test(growth.brief??''))add(bad,'FIELD_OR_STRUCTURE','chapters.growth.brief');
  for(const c of Object.keys(chapters))if(!RULES.chapters.includes(c))add(bad,'FIELD_OR_STRUCTURE',`chapters.${c}`);
  if(hasWest){
    for(const k of ['outer','middle','inner'])need(`skeleton.layers.${k}.body`);
    for(const p of PLANETS)for(const f of ['role','p1','p2','p3'])if(!rep.audit?.planets?.[p]?.[f])add(bad,'REQUIRED_FIELD',`audit.planets.${p}.${f}`);
  }else if(rep.audit?.planets||rep.crosscheck?.length)add(bad,'FIELD_OR_STRUCTURE','audit');
  (rep.crosscheck??[]).forEach((c,i)=>{
    const systems=c.systems??[];
    if(systems.length<2||systems.some((s)=>!SUPPORT.includes(s)))add(bad,'FIELD_OR_STRUCTURE',`crosscheck[${i+1}].systems`);
  });
  const slots={};
  (rep.crosscheck??[]).forEach((c,i)=>{
    const key=[...c.systems??[]].sort().join('+');slots[key]=(slots[key]??0)+1;
    if(slots[key]>2)add(bad,'CROSSCHECK_SLOT',`crosscheck[${i+1}]`);
  });
  for(const [where,v] of [...collect(rep,'skeleton.refs'),...collect(rep,'gifts.items[].refs'),...collect(rep,'chapters.*.refs')])for(const r of v??[])if(!/^(Western astrology|BaZi|Persona)·.+/.test(String(r)))add(bad,'FIELD_OR_STRUCTURE',where);
  for(const [path,fields] of Object.entries(RULES.required_each??{}))for(const [where,v] of collect(rep,path))for(const f of fields)if(!(v&&typeof v==='object'&&v[f]))add(bad,'REQUIRED_FIELD',`${where}.${f}`);
  const years=[...collect(rep,'years.calendar[].span'),...collect(rep,'years.decade[].span')].map(([,v])=>String(v??'').match(/^\d{4}/)).filter(Boolean).map((m)=>+m[0]);
  const cur=new Date().getFullYear();
  if(years.length&&(years.length!==10||years.some((y,i)=>y!==years[0]+i)||![cur,cur+1].includes(years[0])))add(bad,'YEAR_SEQUENCE','years');
  (rep.basis?.confidence??[]).forEach((c,i)=>{if(!LEVELS.includes(c.level)||!isObj(c)||!c.item||!c.why)add(bad,'FIELD_OR_STRUCTURE',`basis.confidence[${i+1}]`);});
  (rep.basis?.counter??[]).forEach((c,i)=>{if(typeof c!=='string')add(bad,'FIELD_OR_STRUCTURE',`basis.counter[${i+1}]`);});
  const forbidden=[/%|％|\bMBTI\b|\baccuracy rate\b|\bhit rate\b|\bprobability\b/i];
  for(const [path,v] of manuscriptStrings(rep)){
    if(untranslatedText(v,['Xuanji',...WEBSITE_BUTTONS]).length)add(bad,'NON_ENGLISH',path);
    if(!path.startsWith('basis.')&&forbidden.some((re)=>re.test(v)))add(bad,'DEFAULT_WORD',path);
    if(path.startsWith('next_questions')&&/birth time|hour pillar|house cusp|algorithm|evidence field/i.test(v))add(bad,'DEFAULT_WORD',path);
    if(/<[a-z/!]/i.test(v))add(bad,'NO_HTML',path);
  }
  if(isObj(rep.translations)){
    for(const [k,v] of Object.entries(rep.translations))if(typeof v!=='string'||!v.trim()||untranslatedText(v).length)add(bad,'TRANSLATION_INVALID',`translations.${k.slice(0,12)}`);
  }else if(rep.translations!==undefined)add(bad,'TRANSLATION_INVALID','translations');
  bad.push(...deniedYearErrorsEn(rep));
  return [...new Map(bad.map((x)=>[x.join(':'),x])).values()];
}
