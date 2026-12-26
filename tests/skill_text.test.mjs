import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=(p)=>readFile(resolve(root,p),'utf8');

test('English skill identity, trigger description, and language contract are present',async()=>{
  const skill=await read('SKILL.md');
  assert.match(skill,/name: xuanji-en/);
  assert.match(skill,/description: Use the Xuanji API/);
  assert.match(skill,/Always respond in English/);
  assert.match(skill,/TRANSLATION_MISSING/);
  assert.match(skill,/Core Pattern/);
  // Website button names stay in Chinese on purpose so users can find them on the Chinese-only site
  const buttons=['「宝殿」','「我的档案」','「时辰校准」','「复制给AI」','「我的关系（缘分合盘）」','玥神','司烬'];
  let stripped=skill;
  for(const b of buttons)stripped=stripped.split(b).join('');
  assert(!/[\p{Script=Han}]/u.test(stripped));
});

test('Skill keeps private user files in the working directory and never in the installed skill',async()=>{
  const skill=await read('SKILL.md');
  assert.match(skill,/Create user files only in the user's authorized working directory/);
  assert.match(skill,/Never write into the installed skill directory/);
  assert.match(skill,/Never place birth JSON in command-line arguments/);
  assert.match(skill,/Birth information must never enter a browser/);
});

test('English host commands use absolute skill-directory paths',async()=>{
  for(const p of ['SKILL.md','reference/report.md','reference/year.md','reference/systems.md','reference/vedic.md','reference/ziwei.md','reference/rectification.md','reference/divination.md']){
    const text=await read(p);
    assert.equal((text.match(/node scripts\//g)||[]).length,0,`${p} contains a package-relative host command`);
  }
});

test('English documentation links resolve to installed files',async()=>{
  for(const p of ['SKILL.md','README.md','reference/report.md','reference/year.md','reference/systems.md','reference/vedic.md','reference/ziwei.md']){
    const text=await read(p),base=dirname(resolve(root,p));
    for(const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
      const target=match[1].split('#')[0];
      if(!target||/^(https?:|mailto:)/.test(target))continue;
      await access(resolve(base,target));
    }
  }
});

test('All English report builders and required resources are installed',async()=>{
  for(const p of ['build_report.mjs','build_doc.mjs','build_vedic.mjs','build_ziwei.mjs','brief.mjs','report_parts.mjs','rules.mjs','doc_rules.mjs','localize.mjs'])await access(resolve(root,'scripts/en',p));
  for(const p of ['template/single-brand-en.html','reference/glossary.md','reference/report.md','reference/year.md','reference/systems.md','reference/vedic.md','reference/ziwei.md'])await access(resolve(root,p));
});

test('English edition preserves report completeness and high-impact decision boundaries',async()=>{
  const skill=await read('SKILL.md'),report=await read('reference/report.md');
  assert.match(skill,/Deliver only a complete report/);
  assert.match(skill,/provide no partial report/);
  assert.match(skill,/Do not make medical, legal, investment/);
  assert.match(skill,/Your call, your responsibility\./);
  assert.match(report,/Never hand-write HTML/);
  assert.match(report,/English validation counts words/);
  assert.match(report,/misses` is required/);
});

test('0.1.1 contracts: website calibration, overseas births, calibration periods and turns',async()=>{
  const skill=await read('SKILL.md'),rect=await read('reference/rectification.md');
  // rc.16: periods and turning years are asked too; unsettled cases still get an answer, never "original judgment upheld"
  assert.match(skill,/`calib\.ask\.periods`/);
  assert.match(skill,/`calib\.ask\.turns`/);
  assert.match(skill,/For now, based on the chart:/);
  assert.match(skill,/Your calibration result:/);
  assert.match(skill,/Never say .original judgment upheld./);
  // 0.1.0: overseas births use local clock time and City, State/Province, Country
  assert.match(skill,/Toronto, ON, Canada/);
  assert.match(skill,/birth\.place\.name/);
  // 0.1.1: rectification points to the website; local ask/score retired; chosen time returns as request_cal.json
  assert.match(rect,/Birth-time calibration/);
  assert.match(rect,/request_cal\.json/);
  assert.match(rect,/profile_cal\.json/);
  assert.match(rect,/no longer used/);
  assert.match(skill,/xuanji-astro\.com/);
});

test('character names use their English names, never pinyin: Yora, Belus, Zebul',async()=>{
  const {readdir}=await import('node:fs/promises');const bad=[];
  const walk=async(d)=>{for(const e of await readdir(resolve(root,d),{withFileTypes:true})){const p=d?d+'/'+e.name:e.name;
    if(e.isDirectory()){if(!['.git','node_modules','tests'].includes(e.name))await walk(p);continue;}
    if(/\.(md|mjs|js|json|html|txt)$/.test(e.name)&&/\b(?:Yue ?shen|Si ?jin|Ze ?bu ?er)\b/i.test(await read(p)))bad.push(p);}};
  await walk('');assert.deepEqual(bad,[],'pinyin character names');
  const readme=await read('README.md'),skill=await read('SKILL.md'),g=await read('reference/glossary.md');
  for(const t of [readme,skill]){assert.match(t,/Yora/);assert.match(t,/Belus/);}
  assert.match(g,/\| 玥神 \| Yora \|/);assert.match(g,/\| 司烬 \| Belus \|/);assert.match(g,/\| 泽布尔 \| Zebul \|/);
});
