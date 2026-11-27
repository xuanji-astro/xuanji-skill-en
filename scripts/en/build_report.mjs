#!/usr/bin/env node
import {existsSync,readFileSync,realpathSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readPrivateJSON,writePrivateText,reasonOf} from '../private_files.mjs';
import {safeData} from '../client.mjs';
import {privateProfile,rectifiedOf,founderQR} from '../build_report.mjs';
import {prerender,verifyReport} from '../prerender.mjs';
import {printPDF} from '../make_pdf.mjs';
import {checkEnglishBrand} from './rules.mjs';
import {localizeHtml,assertEnglish,printMissing} from './localize.mjs';

const HERE=dirname(fileURLToPath(import.meta.url));
const TEMPLATE=readFileSync(join(HERE,'..','..','template','single-brand-en.html'),'utf8');
const SKILL_VERSION='0.1.1-en.1';

export function buildEnglishReport(prof,rep,rect=null){
  if(!prof||prof.schema!=='xuanji.handoff/0.1'||prof.bazi?.status!=='ok'||!prof.method)throw Error('PROFILE_INVALID');
  const issues=checkEnglishBrand(rep,prof);
  if(issues.length)throw Error('REPORT_RULES_FAILED');
  const publicProfile=privateProfile(prof),rectified=rectifiedOf(prof,rect);
  try{safeData(publicProfile);safeData(rep);}catch{throw Error('REPORT_INVALID');}
  const blob=JSON.stringify({profile:publicProfile,report:rep,rectified,founder_qr:founderQR(),built_at:new Date().toISOString(),skill_version:SKILL_VERSION}).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
  const source=TEMPLATE.replace('__XJ_DATA__',()=>blob);
  const {html,app,data}=prerender(source);
  const verificationData={...data,report:{...data.report,translations:undefined}};
  const gaps=verifyReport(app,verificationData);
  if(gaps.length){const error=Error('REPORT_INCOMPLETE');error.gaps=gaps;throw error;}
  const english=localizeHtml(html,rep.translations??{});
  assertEnglish(english);
  return english;
}

export async function main(args){
  const flags={};
  for(let i=0;i<args.length;i+=2){const k=args[i],v=args[i+1];if(!['--profile','--report','--out','--pdf','--rectify'].includes(k)||!v||v.startsWith('--')||flags[k])throw Error('REPORT_CONFIG_INVALID');flags[k]=v;}
  if(!flags['--profile']||!flags['--report']||!flags['--out']||!/\.html?$/i.test(flags['--out']))throw Error('REPORT_CONFIG_INVALID');
  if(flags['--pdf']&&(resolve(flags['--pdf'])===resolve(flags['--out'])||!/\.pdf$/i.test(flags['--pdf'])))throw Error('REPORT_CONFIG_INVALID');
  for(const out of [flags['--out'],flags['--pdf']])if(out&&existsSync(out))throw Error('OUTPUT_EXISTS');
  const prof=await readPrivateJSON(flags['--profile'],2097152),rep=await readPrivateJSON(flags['--report'],1048576);
  const rect=flags['--rectify']?await readPrivateJSON(flags['--rectify'],262144):null;
  rectifiedOf(prof,rect);
  const issues=checkEnglishBrand(rep,prof);
  if(issues.length){console.error('REPORT_RULES_HINT '+issues.slice(0,12).map(([c,p])=>`${c}:${p}`).join(','));throw Error('REPORT_RULES_FAILED');}
  let html;
  html=buildEnglishReport(prof,rep,rect);
  await writePrivateText(flags['--out'],html);
  console.log('REPORT_SAVED');
  if(flags['--pdf']){let result;try{result=await printPDF(html,flags['--pdf']);}catch(e){result='FAILED';const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);}console.log(result==='SAVED'?'PDF_SAVED':'PDF_SKIPPED_'+result);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href)main(process.argv.slice(2)).catch((e)=>{
  const allowed=['PROFILE_INVALID','REPORT_INVALID','REPORT_RULES_FAILED','REPORT_INCOMPLETE','REPORT_CONFIG_INVALID','PRIVATE_FILE_INVALID','RECTIFY_INVALID','RECTIFY_PROFILE_MISMATCH','OUTPUT_EXISTS','TRANSLATION_MISSING'];
  console.error(allowed.includes(e.message)?e.message:'REPORT_FAILED');printMissing(e);if(e?.message==='REPORT_INCOMPLETE'&&e.gaps?.length)console.error('REPORT_INCOMPLETE_HINT '+e.gaps.slice(0,12).join('; '));const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);process.exitCode=1;
});
