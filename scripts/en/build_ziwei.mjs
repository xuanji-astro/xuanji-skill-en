#!/usr/bin/env node
import {existsSync,realpathSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {resolve,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readPrivateJSON,writePrivateText,writePrivateBytes,reasonOf} from '../private_files.mjs';
import {safeData} from '../client.mjs';
import {founderQR} from '../build_report.mjs';
import {printPDF} from '../make_pdf.mjs';
import {zipFiles} from '../build_vedic.mjs';
import {renderZiwei} from '../ziwei_render.mjs';
import {checkZiwei,verifyZiwei} from '../build_ziwei.mjs';
import {localizeZiweiHtml,localizeText,assertEnglish,printMissing,unwrapTranslations,ZIWEI_TERMS} from './localize.mjs';
import {translateZiweiEnums} from './enum_translate.mjs';

const FLAGS=['--ziwei','--out','--pdf','--pack','--zip','--translations'];
export async function main(args){
  const flags={};
  for(let i=0;i<args.length;i+=2){const k=args[i],v=args[i+1];if(!FLAGS.includes(k)||!v||v.startsWith('--')||flags[k])throw Error('REPORT_CONFIG_INVALID');flags[k]=v;}
  if(!flags['--ziwei']||!flags['--out']||!/\.html?$/i.test(flags['--out']))throw Error('REPORT_CONFIG_INVALID');
  if((flags['--pdf']&&!/\.pdf$/i.test(flags['--pdf']))||(flags['--pack']&&!/\.txt$/i.test(flags['--pack']))||(flags['--zip']&&!/\.zip$/i.test(flags['--zip'])))throw Error('REPORT_CONFIG_INVALID');
  const outs=['--out','--pdf','--pack','--zip'].map((k)=>flags[k]).filter(Boolean);
  if(new Set(outs.map((p)=>resolve(p))).size!==outs.length)throw Error('REPORT_CONFIG_INVALID');
  for(const out of outs)if(existsSync(out))throw Error('OUTPUT_EXISTS');
  const v=await readPrivateJSON(flags['--ziwei'],262144),translations=unwrapTranslations(flags['--translations']?await readPrivateJSON(flags['--translations'],524288):{});
  try{safeData(v);safeData(translations);}catch{throw Error('REPORT_INVALID');}
  const bad=checkZiwei(v);if(bad)throw Error(bad);
  let html,pack;
  try{
    translateZiweiEnums(v.chart);
    const rendered=renderZiwei(v.chart,{qr:founderQR(),timeSource:v.time_source});
    const gaps=verifyZiwei(v.chart,rendered.html,rendered.pack);if(gaps.length)throw Error('REPORT_INCOMPLETE');
    html=localizeZiweiHtml(rendered.html,translations);pack=localizeText(rendered.pack,{...ZIWEI_TERMS,...translations});   // same Zi Wei names as the chart (Qi Sha, Huo Xing …)
    assertEnglish(html);assertEnglish(pack);
  }catch(e){if(['TRANSLATION_MISSING','REPORT_INCOMPLETE'].includes(e.message))throw e;throw Error('REPORT_INCOMPLETE');}
  await writePrivateText(flags['--out'],html);console.log('REPORT_SAVED');
  const files=[{name:basename(flags['--out']),data:Buffer.from(html,'utf8')}];
  if(flags['--pdf']){
    let result;try{result=await printPDF(html,flags['--pdf'],{minPages:2});}catch(e){result='FAILED';const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);}
    console.log(result==='SAVED'?'PDF_SAVED':'PDF_SKIPPED_'+result);
    if(result==='SAVED')files.unshift({name:basename(flags['--pdf']),data:await readFile(flags['--pdf'])});
  }
  if(flags['--pack']){await writePrivateText(flags['--pack'],pack);console.log('PACK_SAVED');}
  if(flags['--zip']){files.push({name:flags['--pack']?basename(flags['--pack']):'ziwei-data.txt',data:Buffer.from(pack,'utf8')});await writePrivateBytes(flags['--zip'],zipFiles(files));console.log('ZIP_SAVED');}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href)main(process.argv.slice(2)).catch((e)=>{
  const allowed=['REPORT_INVALID','REPORT_INCOMPLETE','REPORT_CONFIG_INVALID','PRIVATE_FILE_INVALID','OUTPUT_EXISTS','ZIWEI_INVALID','ZIWEI_TIME_UNKNOWN','TRANSLATION_MISSING'];
  console.error(allowed.includes(e.message)?e.message:'REPORT_FAILED');printMissing(e);const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);process.exitCode=1;
});
