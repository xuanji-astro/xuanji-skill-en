#!/usr/bin/env node
import {realpathSync} from 'node:fs';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readPrivateJSON,writePrivateText,reasonOf} from '../private_files.mjs';
import {PARTS,mergePart} from '../report_parts.mjs';
import {checkEnglishBrand} from './rules.mjs';

export const EN_PARTS=PARTS.map((spec,i)=>i===0?[spec[0],[...spec[1],'translations']]:spec);

function ownerOf(path){
  let m=path.match(/chapters\.([a-z]+)/);if(m)return EN_PARTS.find(([,,c])=>c===m[1])?.[0];
  if(/^years\.|^YEAR/.test(path)||path==='years')return '11-years.json';
  if(/^audit\.|^closing/.test(path))return '12-audit-closing.json';
  if(/^skeleton\.|^gifts\./.test(path))return '02-skeleton-gifts.json';
  return '01-overview.json';
}

export async function combineEnglish(profilePath,dir,outPath){
  const profile=await readPrivateJSON(profilePath,2097152),report={},present=new Set();let bad=false;
  for(const spec of EN_PARTS){
    const file=join(dir,spec[0]);let value;
    try{value=await readPrivateJSON(file,262144);}catch(e){console.error(`${e.message==='PRIVATE_FILE_INVALID'?'PART_MISSING_OR_PRIVATE':'PART_INVALID'} ${spec[0]}`);bad=true;continue;}
    const problem=mergePart(report,value,spec);if(problem){console.error(`PART_INVALID ${spec[0]} structure`);bad=true;}else present.add(spec[0]);
  }
  const issues=checkEnglishBrand(report,profile);
  for(const [code,path] of issues){
    const owner=ownerOf(path);if(!present.has(owner))continue;
    if(present.size<EN_PARTS.length&&owner==='01-overview.json'&&['LENGTH_SHORT','SYSTEM_COVERAGE','ITEM_COUNT'].includes(code))continue;
    console.error(`PART_INVALID ${owner} ${code}:${path}`);
  }
  if(bad||(issues.length&&present.size===EN_PARTS.length))return false;
  if(issues.length&&present.size<EN_PARTS.length){
    const actionable=issues.filter(([code,path])=>present.has(ownerOf(path))&&!(ownerOf(path)==='01-overview.json'&&['LENGTH_SHORT','SYSTEM_COVERAGE','ITEM_COUNT'].includes(code)));
    if(actionable.length)return false;
  }
  await writePrivateText(outPath,JSON.stringify(report,null,2)+'\n');
  console.log('REPORT_PARTS_MERGED');return true;
}

export async function main(args){
  const flags={};for(let i=0;i<args.length;i+=2){const k=args[i],v=args[i+1];if(!['--profile','--dir','--out'].includes(k)||!v||v.startsWith('--')||flags[k])throw Error('PARTS_CONFIG_INVALID');flags[k]=v;}
  if(!flags['--profile']||!flags['--dir']||!flags['--out'])throw Error('PARTS_CONFIG_INVALID');
  const rel=relative(resolve(flags['--dir']),resolve(flags['--out']));if(rel===''||(!rel.startsWith('..')&&!isAbsolute(rel)))throw Error('PARTS_CONFIG_INVALID');
  if(!(await combineEnglish(flags['--profile'],flags['--dir'],flags['--out'])))process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href)main(process.argv.slice(2)).catch((e)=>{
  console.error(['PARTS_CONFIG_INVALID','PRIVATE_FILE_INVALID','PRIVATE_CREATE_FAILED'].includes(e.message)?e.message:'PARTS_FAILED');
  const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);process.exitCode=1;
});
