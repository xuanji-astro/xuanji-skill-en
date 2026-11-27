#!/usr/bin/env node
import {existsSync,realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readPrivateJSON,writePrivateText,reasonOf} from '../private_files.mjs';
import {safeData} from '../client.mjs';
import {founderQR} from '../build_report.mjs';
import {printPDF} from '../make_pdf.mjs';
import {renderDoc,verifyDoc} from '../build_doc.mjs';
import {checkZiwei} from '../build_ziwei.mjs';
import {checkEnglishDoc} from './doc_rules.mjs';
import {localizeHtml,assertEnglish,printMissing,ZIWEI_TERMS} from './localize.mjs';

const FLAGS=['--kind','--report','--out','--pdf','--view','--profile','--year','--hits','--ziwei'];
const NEEDS={year:['--profile','--year','--view','--report','--out'],fenshu:['--profile','--view','--report','--out'],ziwei:['--ziwei','--report','--out']};
const ALLOWED={year:['--profile','--year','--view'],fenshu:['--profile','--view','--year','--hits'],ziwei:['--ziwei']};

export function buildEnglishDoc(kind,inp){
  const issues=checkEnglishDoc(kind,inp);
  if(issues.length)throw Error('REPORT_RULES_FAILED');
  if(kind==='ziwei'&&checkZiwei(inp.ziwei))throw Error('ZIWEI_INVALID');
  let rendered;
  try{rendered=renderDoc(kind,inp,founderQR());}catch{throw Error('REPORT_INCOMPLETE');}
  const report={...inp.report,translations:undefined};
  const gaps=verifyDoc(report,rendered,inp.hits);
  if(gaps.length){const error=Error('REPORT_INCOMPLETE');error.gaps=gaps;throw error;}
  const html=localizeHtml(rendered,kind==='ziwei'?{...ZIWEI_TERMS,...(inp.report.translations??{})}:inp.report.translations??{});   // Zi Wei names (七杀 太阳 火星) differ from BaZi / Western
  assertEnglish(html);
  return html;
}

export async function main(args){
  const flags={};
  for(let i=0;i<args.length;i+=2){const k=args[i],v=args[i+1];if(!FLAGS.includes(k)||!v||v.startsWith('--')||flags[k])throw Error('REPORT_CONFIG_INVALID');flags[k]=v;}
  const kind=flags['--kind'];
  if(kind==='yishi')throw Error('YISHI_NO_REPORT');
  if(!NEEDS[kind]||NEEDS[kind].some((k)=>!flags[k]))throw Error('REPORT_CONFIG_INVALID');
  if(Object.keys(flags).some((k)=>!['--kind','--report','--out','--pdf',...ALLOWED[kind]].includes(k)))throw Error('REPORT_CONFIG_INVALID');
  if(!/\.html?$/i.test(flags['--out'])||(flags['--pdf']&&(resolve(flags['--pdf'])===resolve(flags['--out'])||!/\.pdf$/i.test(flags['--pdf']))))throw Error('REPORT_CONFIG_INVALID');
  for(const out of [flags['--out'],flags['--pdf']])if(out&&existsSync(out))throw Error('OUTPUT_EXISTS');
  const read=(k,max)=>flags[k]?readPrivateJSON(flags[k],max):null;
  const inp={report:await read('--report',1048576),profile:await read('--profile',2097152),year:await read('--year',2097152),view:await read('--view',65536),hits:await read('--hits',262144),ziwei:await read('--ziwei',1048576)};
  for(const v of Object.values(inp))if(v){try{safeData(v);}catch{throw Error('REPORT_INVALID');}}
  const issues=checkEnglishDoc(kind,inp);
  if(issues.length){console.error('REPORT_RULES_HINT '+issues.slice(0,12).map(([c,p])=>`${c}:${p}`).join(','));throw Error('REPORT_RULES_FAILED');}
  const html=buildEnglishDoc(kind,inp);
  await writePrivateText(flags['--out'],html);
  console.log('REPORT_SAVED');
  if(flags['--pdf']){let result;try{result=await printPDF(html,flags['--pdf']);}catch(e){result='FAILED';const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);}console.log(result==='SAVED'?'PDF_SAVED':'PDF_SKIPPED_'+result);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href)main(process.argv.slice(2)).catch((e)=>{
  const allowed=['YISHI_NO_REPORT','REPORT_INVALID','REPORT_RULES_FAILED','REPORT_INCOMPLETE','REPORT_CONFIG_INVALID','PRIVATE_FILE_INVALID','OUTPUT_EXISTS','TRANSLATION_MISSING','ZIWEI_INVALID'];
  console.error(allowed.includes(e.message)?e.message:'REPORT_FAILED');printMissing(e);if(e?.message==='REPORT_INCOMPLETE'&&e.gaps?.length)console.error('REPORT_INCOMPLETE_HINT '+e.gaps.slice(0,12).join('; '));const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);process.exitCode=1;
});
