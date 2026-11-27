import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {mkdtemp,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {personalReport,englishDocFixture,sourceTranslations} from './english_fixtures.mjs';
import {checkEnglishBrand} from '../scripts/en/rules.mjs';
import {buildEnglishReport} from '../scripts/en/build_report.mjs';
import {checkEnglishDoc} from '../scripts/en/doc_rules.mjs';
import {buildEnglishDoc} from '../scripts/en/build_doc.mjs';
import {localizeText,localizeHtml,untranslatedText,assertEnglish} from '../scripts/en/localize.mjs';
import {checkPDF} from '../scripts/make_pdf.mjs';
import {createPrivateJSON} from '../scripts/create_private_json.mjs';
import {assertPrivateFile} from '../scripts/private_files.mjs';
import {combineEnglish,EN_PARTS} from '../scripts/en/report_parts.mjs';

const read=(p)=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const profile=()=>read('./fixtures/profile_sample.json');
const noHan=(value)=>assert.deepEqual(untranslatedText(value),[]);

function docInput(kind){
  const prof=profile();prof.vedic={status:'ok'};
  const view=read(kind==='year'?'./fixtures/xuanji_year_synth.json':'./fixtures/xuanji_fenshu_view.json');
  const year=read('./fixtures/year_synth.json'),hits=read('./fixtures/hits.json'),ziwei=read('./fixtures/ziwei_synthetic.json');
  const source=read(kind==='year'?'./fixtures/year_report.json':kind==='fenshu'?'./fixtures/fenshu_report.json':'./fixtures/ziwei_report_fuqi.json');
  const report=englishDocFixture(source,kind==='ziwei'?null:view);
  if(report.four?.['出厂底色'])report.four['出厂底色'].em=prof.method.persona.base.type;
  report.translations=sourceTranslations(prof,year,view,ziwei,hits);
  return {report,profile:prof,year,view,hits,ziwei};
}

test('English glossary separates terms and removes Chinese punctuation',()=>{
  const out=localizeText('太阳在狮子，水星刑冥王。');
  assert.match(out,/Sun in Leo/);assert.match(out,/Mercury Square Pluto/);assert(!out.includes('，'));
  assert.equal(localizeText('2026 年 7 月'),'July 2026');
});

test('English personal report accepts a complete manuscript and rejects language or structure failures',()=>{
  const prof=profile(),rep=personalReport(prof);
  assert.deepEqual(checkEnglishBrand(rep,prof),[]);
  const short=structuredClone(rep);short.chapters.career.sections[0].body='Too short.';
  assert(checkEnglishBrand(short,prof).some(([c,p])=>c==='LENGTH_SHORT'&&p.startsWith('chapters.career')));
  const wrong=structuredClone(rep);wrong.cover.support=['BaZi'];
  assert(checkEnglishBrand(wrong,prof).some(([c])=>c==='SYSTEM_COVERAGE'));
  const chinese=structuredClone(rep);chinese.closing='这不是英文。';
  assert(checkEnglishBrand(chinese,prof).some(([c])=>c==='NON_ENGLISH'));
});

test('English personal report renders complete static HTML without Chinese or raw birth data',()=>{
  const prof=profile(),rep=personalReport(prof),html=buildEnglishReport(prof,rep);
  assert.match(html,/<html lang="en">/);assert(html.includes('A specific pattern in daily life'));
  assert(html.includes('href="#w-sun"'));assert(!html.includes('id="xj-data"'));
  noHan(html);
  for(const raw of [prof.birth.date,prof.birth.time,prof.birth.city])assert(!html.includes(raw));
});

test('Built reports and data packs contain no Synthetic placeholders and no Chinese characters',()=>{
  // 0.1.1-en.1 guard: translations must be real reviewed English, never the placeholder generator
  const prof=profile(),rep=personalReport(prof),html=buildEnglishReport(prof,rep);
  assert(!html.includes('Synthetic')&&!html.includes('layout testing'));
  for(const kind of ['year','fenshu','ziwei']){
    const out=buildEnglishDoc(kind,docInput(kind));
    assert(!out.includes('Synthetic')&&!out.includes('layout testing'),kind);
    noHan(out);
  }
});

test('English annual, multi-system, and Zi Wei focus reports pass rules and render completely',()=>{
  for(const kind of ['year','fenshu','ziwei']){
    const inp=docInput(kind);assert.deepEqual(checkEnglishDoc(kind,inp),[]);
    const html=buildEnglishDoc(kind,inp);
    assert.match(html,/lang="en"/);noHan(html);
    assert(html.includes(kind==='year'?'July':kind==='fenshu'?'Clear signal':'Who you may love'));
  }
});

test('English report validation rejects missing structure and mismatched view data',()=>{
  const inp=docInput('year');inp.report.months=[];
  assert(checkEnglishDoc('year',inp).some(([c,p])=>c==='ITEM_COUNT'&&p==='months'));
  const wrong=docInput('year');wrong.report.glance.key_month_label='March 2027';
  assert(checkEnglishDoc('year',wrong).some(([c,p])=>c==='VIEW_MISMATCH'&&p==='glance.key_month_label'));
});

test('PDF validation accepts English fonts only in English mode',()=>{
  const pages=Array.from({length:5},()=>'\n<< /Type /Page >>').join('');
  const buf=Buffer.from('%PDF-1.4\n'+pages+'\n/BaseFont /AAAAAA+Helvetica\n'+'x'.repeat(30000));
  assert.equal(checkPDF(buf,{requireCJK:false}),null);
  assert.equal(checkPDF(buf,{requireCJK:true}),'FONT');
});

test('English Vedic and Zi Wei CLIs create private English HTML, data pack, and ZIP without overwrite',async()=>{
  for(const kind of ['vedic','ziwei']){
    const dir=await mkdtemp(join(tmpdir(),`xj-en-${kind}-`));
    const source=read(kind==='vedic'?'./fixtures/vedic_sample.json':'./fixtures/ziwei_synthetic.json');
    const input=join(dir,`${kind}.json`),translations=join(dir,'translations.json');
    // enum fields and glossary cover the fixtures end to end; the build must need no extra translations
    await createPrivateJSON(input,source);await createPrivateJSON(translations,{});
    const out=join(dir,`${kind}-chart.html`),pack=join(dir,`${kind}-data.txt`),zip=join(dir,`${kind}-chart.zip`);
    const script=fileURLToPath(new URL(`../scripts/en/build_${kind}.mjs`,import.meta.url));   // .pathname keeps %-escapes: breaks under non-ASCII folders (e.g. 玄玑skill) and on Windows
    const args=[script,`--${kind}`,input,'--out',out,'--pack',pack,'--zip',zip,'--translations',translations];
    const result=spawnSync(process.execPath,args,{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    for(const p of [out,pack,zip]){assert(existsSync(p));await assertPrivateFile(p);}
    const html=readFileSync(out,'utf8'),txt=readFileSync(pack,'utf8');
    noHan(html);noHan(txt);
    assert(!html.includes('Synthetic')&&!txt.includes('Synthetic'));
    assert(!html.includes('layout testing')&&!txt.includes('layout testing'));
    assert.equal(spawnSync(process.execPath,args,{encoding:'utf8'}).status,1);
  }
});

test('English personal report can be privately assembled from twelve resumable parts',async()=>{
  const prof=profile(),rep=personalReport(prof),dir=await mkdtemp(join(tmpdir(),'xj-en-parts-')),parts=join(dir,'report-parts');
  await mkdir(parts);
  const profilePath=join(dir,'profile.json'),out=join(dir,'report.json');
  await createPrivateJSON(profilePath,prof);
  for(const spec of EN_PARTS){
    const value={};
    for(const key of spec[1])if(rep[key]!==undefined)value[key]=structuredClone(rep[key]);
    if(spec[2])value.chapters={[spec[2]]:structuredClone(rep.chapters[spec[2]])};
    await createPrivateJSON(join(parts,spec[0]),value);
  }
  assert.equal(await combineEnglish(profilePath,parts,out),true);
  await assertPrivateFile(out);
  const merged=JSON.parse(readFileSync(out,'utf8'));
  assert.equal(merged.schema,'xuanji.report/0.5');
  assert.doesNotThrow(()=>buildEnglishReport(prof,merged));
});

test('Translation gate stops mixed-language output',()=>{
  assert.throws(()=>assertEnglish(localizeHtml('<html lang="zh-CN"><p>未翻译的自由判词</p>')),/TRANSLATION_MISSING/);
});
