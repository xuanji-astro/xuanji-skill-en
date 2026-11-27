#!/usr/bin/env node
import {realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {readPrivateJSON,reasonOf} from '../private_files.mjs';
import {makeBrief} from '../brief.mjs';
import {RULES} from './rules.mjs';
import {localizeData} from './localize.mjs';

const rules={schema:RULES.schema,language:'en',instructions:'Follow reference/report.md and reference/glossary.md. Write English prose; retain canonical internal keys. Supply reviewed translations for free-form Chinese API text.',minimum_words:{with_birth_time:9000,without_birth_time:6000}};

export function makeEnglishBrief(profile){
  const brief=makeBrief(profile,rules);
  brief.plate=localizeData(brief.plate);
  return brief;
}

export async function main(args){
  if(args.length!==1||args[0].startsWith('--'))throw Error('BRIEF_CONFIG_INVALID');
  const profile=await readPrivateJSON(args[0],2097152);
  process.stdout.write(JSON.stringify(makeEnglishBrief(profile))+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href)main(process.argv.slice(2)).catch((e)=>{
  console.error(['BRIEF_CONFIG_INVALID','PROFILE_INVALID','PRIVATE_FILE_INVALID'].includes(e.message)?e.message:'BRIEF_FAILED');
  const w=reasonOf(e);if(w)console.error('WINDOWS_REASON '+w);process.exitCode=1;
});
