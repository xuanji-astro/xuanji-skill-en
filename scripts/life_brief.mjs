#!/usr/bin/env node
// Builds the private English prompt used to write a six-paragraph K-Line Diary review.
// SPDX-License-Identifier: Apache-2.0
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readPrivateJSON, writePrivateText } from './private_files.mjs';
import { PARAS } from './life_rules.mjs';
import { REVIEW_SCHEMA } from './life_review.mjs';

const csv = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const say = (list) => (list || []).map((x) => `${x.system}: ${x.text || x.line}`).join('; ');

export function lifeBriefOf(R) {
  if (!R || R.schema !== REVIEW_SCHEMA || !Array.isArray(R.items)) throw Error('REVIEW_INVALID');
  const head = [
    'This is my K-Line Diary: what I logged, my plans and results, what I added after checking the chart lines, and the Life K-Line weather for those days. The weather comes from my chart and does not depend on what happened later. Help me review my choices and plan the next stretch. Write exactly these six paragraphs in this order:',
    '',
    '1. One line: sum up how this stretch felt, including the number of tailwind and headwind days. Give a judgment only. Open by marking two to five words with **double asterisks**: the page shows them in the largest type, so name the one thing that mattered most about me in this stretch, not just the weather.',
    '2. Weather and you: separate what the weather made harder or easier from what came from my own choices. For past events, give judgment and comparison only, with no advice. If AS YOU LIVED IT is present, follow it: days that went up in a headwind are ones I carried myself; days that went down in a tailwind are ones the weather did not save. If the two do not line up, say so plainly. Do not force a match and do not quote scores.',
    '3. Your patterns: use only MY LOGGED EVENTS, MY NOTES, and PLANS as evidence. Include dates. A pattern needs at least two events; with one event, say it appeared once and needs more observation. You may also name where one of my strengths works best. If the diary is thin, say so.',
    '4. Breakthrough: identify the main sticking point from my logged events. Give one next step that uses a logged strength or available resource on the easiest future day in AHEAD. State what to do, when, and why. This is advice, not a promise.',
    '5. The next stretch: sum up the next two weeks of weather, give one precaution for the hardest day based on my pattern, and propose one rule about my own behavior. I decide whether to adopt it.',
    '6. What you adjusted: say which plan results I agreed with and will keep, which I disagreed with, and what I would change next time. Compare with PREVIOUS STRETCH. End by saying whether the diary is thick enough for a conclusion, and mention that I can add what happened on DAYS TO ASK.',
    '',
    `Rules: reply with exactly ${PARAS} paragraphs separated by blank lines. Do not add headings, numbers, tables, or code fences. Each paragraph must be at most 150 words. Mark only the few most important words with **double asterisks**. Do not use em or en dashes. Do not use a “not X but Y” contrast.`,
    'Keep four things separate: what the chart said, the advice I received, my decision, and the later result. Do not use fate words, accuracy claims, or guarantees. My verdict that a line rang true is a personal check, not proof.',
    'Do not invent anything I did not log or assume I have a partner or children. Paragraphs 2 and 3 may mention only logged dates. Paragraphs 4 and 5 may mention logged dates or dates within the next 62 days. For money, discuss only my behavior and never what to buy or when to trade.',
    '',
    'MY RULES',
    ...(R.rules.length ? R.rules.map((x) => '- ' + x) : ['(none recorded)']),
  ].join('\n');
  const summary = { period: R.period, weather_granularity: R.granularity, records: R.records, plan_follow_through: R.plans ? { total: R.plans.total, followed: R.plans.followed, changed: R.plans.changed, skipped: R.plans.skipped, pending: R.plans.pending } : null, definitions: R.definitions };
  const rows = R.items.map((x) => [x.date, x.weather ? x.weather.weather : '', x.weather ? x.weather.direction : '', x.weather && x.weather.relative_to_period ? x.weather.relative_to_period : '', x.what, x.decision, x.kept || 'not said', x.box, say(x.chart_lines_for_area)].map(csv).join(','));
  const asks = R.days_to_ask.map((p) => [p.date, p.reason, p.weather.weather, say(p.chart_lines)].map(csv).join(','));
  const two = R.ahead && R.ahead.two_weeks;
  const ahead = [
    two ? `Next ${two.days} days: ${two.tailwind_days} tailwind days${two.wind_changes.length ? '; wind changes on ' + two.wind_changes.join(', ') : ''}` : 'Next two weeks: no daily bars available',
    two && two.easiest ? `Easiest: ${two.easiest.date} (${two.easiest.weather.weather}); ${say(two.easiest.chart_lines)}` : '',
    two && two.hardest ? `Hardest: ${two.hardest.date} (${two.hardest.weather.weather}); ${say(two.hardest.chart_lines)}` : '',
    ...((R.ahead && R.ahead.months) || []).map((m) => `${m.weather.period}: ${m.weather.weather}. ${say(m.chart_lines)}`),
  ].filter(Boolean);
  const plans = (R.plans ? R.plans.items : []).map((x) => [x.date, x.plan, x.advice, x.did || 'pending', x.result, x.own || 'not said', x.next].map(csv).join(','));
  const notes = (R.notes || []).map((x) => [x.date, x.area, x.chart_line, x.verdict, x.note].map(csv).join(','));
  const groups = (R.weather_groups || []).map((g) => `${g.weather} (${g.count}): ${g.entries.join('; ')}`);
  const S = R.lived, lived = S ? ['date,weather,me', ...S.each.map((x) => [x.date, x.weather, x.self].join(',')), `up in a headwind ${S.kinds['headwind-up'].length}, up in a tailwind ${S.kinds['tailwind-up'].length}, down in a tailwind ${S.kinds['tailwind-down'].length}, down in a headwind ${S.kinds['headwind-down'].length}`, `best day ${S.best.date}: ${S.best.what.join('; ')}`, `hardest day ${S.hardest.date}: ${S.hardest.what.join('; ')}`].join('\n') : '';
  const P = R.previous_period;
  const previous = P ? (P.entries ? `${P.start} to ${P.end}: ${P.logged_days} logged days, ${P.entries} entries; ${P.plans} plans, ${P.followed_or_changed} followed or changed\n${P.notes.join('\n')}` : `${P.start} to ${P.end}: nothing logged`) : '(none)';
  return `${head}\n\nSUMMARY\n${JSON.stringify(summary)}\n\nMY LOGGED EVENTS\ndate,weather,direction,within this stretch,what happened,my decision,followed my rule,box,chart lines for this area\n${rows.join('\n')}\n${lived ? `\nAS YOU LIVED IT\n${lived}\n` : ''}\nPLANS\ndate,plan,advice at the time,followed plan,result,my view,next adjustment\n${plans.join('\n') || '(none)'}\n\nMY NOTES\ndate,area,chart line,my verdict,my note\n${notes.join('\n') || '(none)'}\n\nGROUPED BY WEATHER\n${groups.join('\n') || '(none)'}\n\nDAYS TO ASK\ndate,reason,weather,chart lines\n${asks.join('\n')}\n\nAHEAD\n${ahead.join('\n')}\n\nPREVIOUS STRETCH\n${previous}\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  (async () => {
    const a = process.argv.slice(2), f = {};
    for (let i = 0; i < a.length; i++) {
      if (!['--review', '--out'].includes(a[i]) || a[i + 1] == null) throw Error('REPORT_CONFIG_INVALID');
      f[a[i]] = a[++i];
    }
    if (!f['--review']) throw Error('REPORT_CONFIG_INVALID');
    if (f['--out'] && existsSync(f['--out'])) throw Error('OUTPUT_EXISTS');
    const text = lifeBriefOf(await readPrivateJSON(f['--review'], 8 * 1048576));
    if (f['--out']) { await writePrivateText(f['--out'], text); console.log('BRIEF_SAVED'); } else process.stdout.write(text);
  })().catch((e) => {
    const code = /^[A-Z_]+$/.test(e.message) ? e.message : 'INTERNAL';
    console.error(code);
    process.exit(code === 'INTERNAL' ? 1 : 2);
  });
}
