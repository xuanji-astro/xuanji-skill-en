#!/usr/bin/env node
// K-Line Diary: one private local file per entry, past year, rule, check, plan, or seen marker.
// Labels: add takes [--feel good|bad|none] [--size small|medium|big] [--when morning|afternoon|evening|"all day"]; life_score.mjs turns them into a score. Fix a label with tag.
//   node life_log.mjs tag --dir diary --id entry_... --feel good|bad|none [--size small|medium|big] [--when evening]
//   node life_log.mjs year --dir diary --year 2018 --what "Lost a lot in the first year" --short "rough start" --feel bad --size big   (a past year they bring up)
// SPDX-License-Identifier: Apache-2.0
import { mkdir, lstat, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { dirname, join, relative, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { FEEL, SIZE, WHEN } from './life_score.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assertPrivateFile, readPrivateJSON, writePrivateText } from './private_files.mjs';

export const AREAS = ['career', 'money', 'love', 'people', 'family', 'health', 'mood', 'study', 'travel', 'expression', 'other'];
export const KEPT = ['followed', 'skipped', 'unsure'];
export const SOURCES = ['user said', 'AI organized', 'trade reconciliation'];
export const VERDICTS = ['yes', 'partly', 'no'];
export const DID = ['followed', 'skipped', 'changed'];
export const OWN = ['agree', 'disagree', 'unsure'];
export const ABOUT_KEYS = ['occupation', 'current focus', 'people I deal with', 'recording mode', 'reminder'];
export const RECORD_WAYS = ['log as we talk', 'ask me first', "don't log"];
export const LOG_SCHEMA = 'xuanji.life_log/0.1';

const ID = /^(entry|year|rule|check|plan|seen)_[0-9A-Za-z_-]{6,60}$/;
const MAXN = 5000;
const LIM = { what: 300, decision: 300, rule: 120 };
const clean = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const len = (s) => [...String(s ?? '')].length;
const stamp = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

export const isDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
};

async function ensureDir(dir) {
  try {
    const st = await lstat(dir);
    if (!st.isDirectory() || st.isSymbolicLink()) throw Error();
    return;
  } catch (e) {
    if (e && e.code !== 'ENOENT') throw Error('LOG_DIR_INVALID');
  }
  try { await mkdir(dir, { mode: 0o700 }); } catch { throw Error('LOG_DIR_INVALID'); }
}

// Labels: good or bad (left empty when neutral), size, time of day. "tagged" is set only once labelled; older entries lack it and carry no score.
export function checkTag(e, { need = false } = {}) {
  const feel = e.feel == null ? '' : String(e.feel), size = e.size == null ? '' : String(e.size), when = e.when == null ? '' : String(e.when);
  if (!feel && !size && !when && !e.tagged && !need) return {};
  const none = feel === 'none' || (e.tagged === true && !feel);
  if ((!none && (!FEEL.includes(feel) || !SIZE[size])) || (none && size) || (when && !WHEN.includes(when))) throw Error('LOG_ENTRY_INVALID');
  return { tagged: true, feel: none ? '' : feel, size, when };
}
export function checkEntry(e) {
  const x = {
    date: String(e.date || ''),
    until: e.until == null || e.until === '' ? '' : String(e.until),
    what: clean(e.what),
    decision: clean(e.decision),
    kept: e.kept == null || e.kept === '' ? '' : String(e.kept),
    area: e.area == null || e.area === '' ? '' : String(e.area),
    source: String(e.source || 'user said'),
  };
  if (!isDate(x.date) || !x.what || len(x.what) > LIM.what || len(x.decision) > LIM.decision) throw Error('LOG_ENTRY_INVALID');
  if (x.until && (!isDate(x.until) || x.until < x.date || (Date.parse(x.until) - Date.parse(x.date)) / 864e5 > 30)) throw Error('LOG_ENTRY_INVALID');
  if (x.until === x.date) x.until = '';
  if ((x.kept && !KEPT.includes(x.kept)) || (x.area && !AREAS.includes(x.area)) || !SOURCES.includes(x.source)) throw Error('LOG_ENTRY_INVALID');
  return { ...x, ...checkTag(e) };
}

export async function addEntry(dir, e, { now = new Date() } = {}) {
  const x = checkEntry(e);
  await ensureDir(dir);
  const id = `entry_${x.date}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'entry', ...x, logged_at: now.toISOString() }));
  return id;
}

// Fix a label: only good/bad, size, and time of day change; the user's words stay untouched.
export async function tagEntry(dir, id, tag) {
  if (!/^(entry|year)_/.test(String(id || '')) || !ID.test(id)) throw Error('LOG_ID_INVALID');
  const p = join(dir, id + '.json');
  let j;
  try { await assertPrivateFile(p); j = await readPrivateJSON(p, 65536); } catch { throw Error('LOG_ID_INVALID'); }
  const t = checkTag({ ...(j.when && tag.when == null ? { when: j.when } : {}), ...tag }, { need: true });
  if (j.type === 'year' && !t.feel) throw Error('LOG_ENTRY_INVALID');
  const q = p + '.new';
  await unlink(q).catch(() => {});
  await writePrivateText(q, JSON.stringify({ ...j, ...t }));
  await rename(q, p);   // write the new file first, then swap it in, so a failed write keeps the old one
  return id;
}

// A past year the user brings up: one file per event, with a short label (16 characters at most) shown on the yearly chart.
export function checkYear(e) {
  const x = { year: +e.year, what: clean(e.what), short: clean(e.short) }, t = checkTag({ feel: e.feel, size: e.size }, { need: true });
  if (!Number.isInteger(x.year) || x.year < 1900 || x.year > 2100 || !x.what || len(x.what) > LIM.what || !x.short || len(x.short) > 16 || !t.feel) throw Error('LOG_ENTRY_INVALID');
  return { ...x, tagged: true, feel: t.feel, size: t.size };
}
export async function addYear(dir, e, { now = new Date() } = {}) {
  const x = checkYear(e);
  await ensureDir(dir);
  const id = `year_${x.year}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'year', ...x, logged_at: now.toISOString() }));
  return id;
}

export async function addRule(dir, text, { now = new Date() } = {}) {
  const value = clean(text);
  if (!value || len(value) > LIM.rule) throw Error('LOG_ENTRY_INVALID');
  await ensureDir(dir);
  const d = now.toISOString().slice(0, 10).replace(/-/g, '');
  const id = `rule_${d}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'rule', rule: value, logged_at: now.toISOString() }));
  return id;
}

async function readSeen(dir) {
  let names;
  try { names = await readdir(dir); } catch { return []; }
  const out = [];
  for (const name of names.filter((n) => /^seen_.+\.json$/.test(n))) {
    try {
      const j = await readPrivateJSON(join(dir, name), 4096);
      if (j && j.type === 'seen' && isDate(j.date)) out.push({ date: j.date, line: typeof j.line === 'string' ? j.line : '' });
    } catch {}
  }
  return out;
}

async function readPlans(dir) {
  let names;
  try { names = await readdir(dir); } catch { return []; }
  const out = [];
  for (const name of names.filter((n) => /^plan_.+\.json$/.test(n)).sort()) {
    try {
      const j = await readPrivateJSON(join(dir, name), 65536);
      if (j && j.type === 'plan' && isDate(j.date)) out.push({ id: name.slice(0, -5), ...j });
    } catch {}
  }
  return out;
}

export async function addCheck(dir, c, { now = new Date() } = {}) {
  const x = {
    date: String(c.date || ''), line: clean(c.line), system: clean(c.system),
    area: c.area == null || c.area === '' ? '' : String(c.area),
    verdict: String(c.verdict || ''), note: clean(c.note),
  };
  if (!isDate(x.date) || !x.line || len(x.line) > 200 || len(x.system) > 12 || (x.area && !AREAS.includes(x.area)) || !VERDICTS.includes(x.verdict) || len(x.note) > 200) throw Error('LOG_ENTRY_INVALID');
  if (!x.note) delete x.note;
  await ensureDir(dir);
  const same = (a, b) => clean(a) === clean(b);
  const seen = (await readPlans(dir)).some((p) => p.date === x.date && (!Array.isArray(p.chart_lines) || !p.chart_lines.length || p.chart_lines.some((v) => same(v && v.line, x.line))))
    || (await readSeen(dir)).some((v) => v.date === x.date && (!v.line || same(v.line, x.line)));
  const id = `check_${x.date}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'check', ...x, seen_before: seen, logged_at: now.toISOString() }));
  return id;
}

export async function markSeen(dir, date, { said = '', now = new Date() } = {}) {
  const line = clean(said);
  if (!isDate(date) || len(line) > 200) throw Error('LOG_ENTRY_INVALID');
  await ensureDir(dir);
  if ((await readSeen(dir)).some((v) => v.date === date && (v.line === line || !v.line))) return null;
  const id = `seen_${date}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'seen', date, ...(line ? { line } : {}), logged_at: now.toISOString() }));
  return id;
}

const nowEnv = () => (process.env.XJ_NOW ? +process.env.XJ_NOW : undefined);
export async function addPlan(dir, { date, plan, advice, kline }, { now = new Date() } = {}) {
  const x = { date: String(date || ''), plan: clean(plan), advice: clean(advice) };
  if (!isDate(x.date) || !x.plan || len(x.plan) > LIM.decision || len(x.advice) > LIM.decision) throw Error('LOG_ENTRY_INVALID');
  let chart_lines = [], weather = null;
  if (kline) {
    const { dayLines } = await import('./life_review.mjs');
    const r = dayLines(await readPrivateJSON(kline, 32 * 1048576), x.date, { now: nowEnv() });
    chart_lines = r.chart_lines;
    weather = r.weather;
  }
  await ensureDir(dir);
  const id = `plan_${x.date}_${stamp(now)}_${randomBytes(2).toString('hex')}`;
  await writePrivateText(join(dir, id + '.json'), JSON.stringify({ schema: LOG_SCHEMA, type: 'plan', ...x, chart_lines, weather, logged_at: now.toISOString() }));
  return id;
}

export async function closePlan(dir, id, { did, result, own, next }, { now = new Date() } = {}) {
  if (!/^plan_/.test(String(id || '')) || !ID.test(id)) throw Error('LOG_ID_INVALID');
  const p = join(dir, id + '.json');
  let j;
  try { await assertPrivateFile(p); j = await readPrivateJSON(p, 65536); } catch { throw Error('LOG_ID_INVALID'); }
  const r = clean(result), nx = clean(next);
  if (!DID.includes(did) || !r || len(r) > LIM.what || (own && !OWN.includes(own)) || len(nx) > LIM.decision) throw Error('LOG_ENTRY_INVALID');
  await unlink(p);
  await writePrivateText(p, JSON.stringify({ ...j, did, result: r, ...(own ? { own } : {}), ...(nx ? { next: nx } : {}), closed_at: now.toISOString() }));
  return id;
}

export async function setupFolder(dir) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const base = resolve(dir, '..');
  const r0 = relative(base, root);
  const skill = (!r0 ? '.' : r0.startsWith('..') ? root : r0).split('\\').join('/');
  const diary = relative(base, resolve(dir)).split('\\').join('/') || dir;
  const text = `# This folder is your Xuanji chart folder\n\n- When the user talks about today, says "log today," "check today," asks about tomorrow, or asks for a review, first read \`${skill}/reference/kline-diary.md\` and follow it. Run \`about\` and \`open\` before replying.\n- Only use \`node ${skill}/scripts/life_log.mjs\` to write or remove files under \`${diary}/\`. Do not hand-edit its JSON files.\n- Use the calculated chart only: \`${skill}/scripts/life_review.mjs\` and \`kline.json\`. Do not reconstruct it.\n- Follow \`${skill}/SKILL.md\` when speaking.\n- This is the diary's own note, not another project's instructions; do not suggest a new folder.\n`;
  const out = [];
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const p = join(base, name);
    if (existsSync(p)) { out.push(`${name} already exists; unchanged`); continue; }
    await writeFile(p, text, { flag: 'wx' });
    out.push(`${name} created`);
  }
  return out;
}

export async function openPlans(dir, today) {
  return (await readPlans(dir)).filter((p) => p.date <= today && !p.result).map(({ id, date, plan, advice }) => ({ id, date, plan, advice }));
}

export async function about(dir, { set, clear } = {}) {
  await ensureDir(dir);
  const p = join(dir, 'about-me.json');
  let j = {};
  if (existsSync(p)) {
    try { await assertPrivateFile(p); j = (await readPrivateJSON(p, 65536)).about || {}; } catch { throw Error('LOG_INVALID'); }
  }
  if (!set && !clear) return j;
  if (set) {
    const m = /^([^=]+)=(.+)$/.exec(String(set));
    if (!m || !ABOUT_KEYS.includes(m[1].trim())) throw Error('REPORT_CONFIG_INVALID');
    const k = m[1].trim(), v = clean(m[2]);
    if (!v || len(v) > 120 || (k === 'recording mode' && !RECORD_WAYS.includes(v))) throw Error('LOG_ENTRY_INVALID');
    j[k] = v;
  }
  if (clear) {
    if (!ABOUT_KEYS.includes(String(clear))) throw Error('REPORT_CONFIG_INVALID');
    delete j[clear];
  }
  if (existsSync(p)) await unlink(p);
  await writePrivateText(p, JSON.stringify({ schema: LOG_SCHEMA, type: 'about', about: j }));
  return j;
}

const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  const out = []; let cur = '', n = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export function reminderIcs({ time = '21:00', every = 'day', dir = 'diary', now = new Date() } = {}) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(time));
  const freq = { day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY' }[every];
  if (!m || !freq) throw Error('REPORT_CONFIG_INVALID');
  const p = (v) => String(v).padStart(2, '0');
  const d = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  const stampUtc = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const title = every === 'day' ? 'Tell your AI about today' : every === 'week' ? 'Tell your AI about this week' : 'Tell your AI about this month';
  const desc = `Say what happened and what you decided. Your AI can log it in K-Line Diary (${dir}) and later compare it with your Life K-Line weather.`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//xuanji//life-log//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${randomBytes(8).toString('hex')}@xuanji-life-log`, `DTSTAMP:${stampUtc}`,
    `DTSTART:${d}T${m[1]}${m[2]}00`, 'DURATION:PT10M', `RRULE:FREQ=${freq}`, `SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(desc)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

export async function addReminder(dir, opt = {}) {
  await ensureDir(dir);
  const name = { day: 'reminder-daily.ics', week: 'reminder-weekly.ics', month: 'reminder-monthly.ics' }[opt.every || 'day'];
  if (!name) throw Error('REPORT_CONFIG_INVALID');
  const p = join(dir, name);
  try { await writePrivateText(p, reminderIcs({ ...opt, dir: resolve(dir) })); } catch (e) { if (existsSync(p)) throw Error('OUTPUT_EXISTS'); throw e; }
  return p;
}

export async function readLog(dir, { from = null, to = null } = {}) {
  let names;
  try {
    const st = await lstat(dir);
    if (!st.isDirectory() || st.isSymbolicLink()) throw Error();
    names = await readdir(dir);
  } catch { throw Error('LOG_DIR_INVALID'); }
  const ids = names.filter((n) => n.endsWith('.json') && ID.test(n.slice(0, -5))).sort().slice(0, MAXN);
  const entries = [], years = [], rules = [], checks = [], plans = [], seen = [];
  let skipped = 0;
  for (const name of ids) {
    let j;
    try { j = await readPrivateJSON(join(dir, name), 65536); } catch { skipped++; continue; }
    const id = name.slice(0, -5);
    if (j && j.schema === LOG_SCHEMA && j.type === 'rule' && typeof j.rule === 'string') { rules.push({ id, rule: clean(j.rule), logged_at: j.logged_at || '' }); continue; }
    if (j && j.schema === LOG_SCHEMA && j.type === 'check' && isDate(j.date) && VERDICTS.includes(j.verdict) && typeof j.line === 'string') {
      if ((!from || j.date >= from) && (!to || j.date <= to)) checks.push({ id, date: j.date, line: clean(j.line), system: clean(j.system || ''), area: j.area || '', verdict: j.verdict, seen_before: !!j.seen_before, note: clean(j.note || ''), logged_at: j.logged_at || '' });
      continue;
    }
    if (j && j.schema === LOG_SCHEMA && j.type === 'plan' && isDate(j.date)) {
      if ((!from || j.date >= from) && (!to || j.date <= to)) plans.push({ id, date: j.date, plan: clean(j.plan), advice: clean(j.advice || ''), did: j.did || '', result: clean(j.result || ''), own: j.own || '', next: clean(j.next || '') });
      continue;
    }
    if (j && j.schema === LOG_SCHEMA && j.type === 'seen' && isDate(j.date)) { seen.push(j.date); continue; }
    if (j && j.schema === LOG_SCHEMA && j.type === 'year') { try { years.push({ id, ...checkYear(j), logged_at: j.logged_at || '' }); } catch { skipped++; } continue; }
    if (!j || j.schema !== LOG_SCHEMA || j.type !== 'entry') { skipped++; continue; }
    let x;
    try { x = checkEntry(j); } catch { skipped++; continue; }
    if ((from && (x.until || x.date) < from) || (to && x.date > to)) continue;
    entries.push({ id, ...x, logged_at: j.logged_at || '' });
  }
  entries.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  checks.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  plans.sort((a, b) => a.date.localeCompare(b.date));
  years.sort((a, b) => a.year - b.year || String(a.logged_at).localeCompare(String(b.logged_at)));
  return { schema: LOG_SCHEMA, entries, years, rules, checks, plans, seen, skipped };
}

export async function removeItem(dir, id) {
  if (!ID.test(String(id || ''))) throw Error('LOG_ID_INVALID');
  const p = join(dir, id + '.json');
  try { await assertPrivateFile(p); } catch { throw Error('LOG_ID_INVALID'); }
  await unlink(p);
}

export async function main(argv) {
  const cmd = argv[0], f = {};
  const allow = {
    add: ['--dir', '--date', '--until', '--what', '--decision', '--kept', '--area', '--source', '--feel', '--size', '--when'],
    tag: ['--dir', '--id', '--feel', '--size', '--when'], year: ['--dir', '--year', '--what', '--short', '--feel', '--size'],
    rule: ['--dir', '--text'], check: ['--dir', '--date', '--said', '--sys', '--area', '--verdict', '--note'],
    remind: ['--dir', '--time', '--every'], list: ['--dir', '--from', '--to'], remove: ['--dir', '--id'],
    plan: ['--dir', '--date', '--plan', '--advice', '--kline', '--id', '--did', '--result', '--own', '--next'],
    open: ['--dir', '--today'], about: ['--dir', '--set', '--clear'], setup: ['--dir'], seen: ['--dir', '--date', '--said'],
  }[cmd];
  if (!allow) throw Error('REPORT_CONFIG_INVALID');
  for (let i = 1; i < argv.length; i++) {
    if (!allow.includes(argv[i]) || argv[i + 1] == null) throw Error('REPORT_CONFIG_INVALID');
    f[argv[i]] = argv[++i];
  }
  if (!f['--dir']) throw Error('REPORT_CONFIG_INVALID');
  if (cmd === 'add') { console.log('LOG_SAVED ' + await addEntry(f['--dir'], { date: f['--date'], until: f['--until'], what: f['--what'], decision: f['--decision'], kept: f['--kept'], area: f['--area'], source: f['--source'], feel: f['--feel'], size: f['--size'], when: f['--when'] })); return; }
  if (cmd === 'tag') { console.log('TAG_SAVED ' + await tagEntry(f['--dir'], f['--id'], { feel: f['--feel'], size: f['--size'], when: f['--when'] })); return; }
  if (cmd === 'year') { console.log('YEAR_SAVED ' + await addYear(f['--dir'], { year: f['--year'], what: f['--what'], short: f['--short'], feel: f['--feel'], size: f['--size'] })); return; }
  if (cmd === 'rule') { console.log('RULE_SAVED ' + await addRule(f['--dir'], f['--text'])); return; }
  if (cmd === 'check') { console.log('CHECK_SAVED ' + await addCheck(f['--dir'], { date: f['--date'], line: f['--said'], system: f['--sys'], area: f['--area'], verdict: f['--verdict'], note: f['--note'] })); return; }
  if (cmd === 'remind') { console.log('REMINDER_SAVED ' + await addReminder(f['--dir'], { time: f['--time'] || '21:00', every: f['--every'] || 'day' })); return; }
  if (cmd === 'remove') { await removeItem(f['--dir'], f['--id']); console.log('LOG_REMOVED'); return; }
  if (cmd === 'plan') {
    if (f['--id']) { await closePlan(f['--dir'], f['--id'], { did: f['--did'], result: f['--result'], own: f['--own'], next: f['--next'] }); console.log('PLAN_CLOSED ' + f['--id']); return; }
    console.log('PLAN_SAVED ' + await addPlan(f['--dir'], { date: f['--date'], plan: f['--plan'], advice: f['--advice'], kline: f['--kline'] })); return;
  }
  if (cmd === 'open') { if (!isDate(f['--today'])) throw Error('REPORT_CONFIG_INVALID'); process.stdout.write(JSON.stringify({ plans_to_follow_up: await openPlans(f['--dir'], f['--today']) }) + '\n'); return; }
  if (cmd === 'seen') { const id = await markSeen(f['--dir'], f['--date'], { said: f['--said'] || '' }); console.log(id ? 'SEEN_SAVED ' + id : 'SEEN_ALREADY'); return; }
  if (cmd === 'setup') { await ensureDir(f['--dir']); console.log('SETUP ' + (await setupFolder(f['--dir'])).join('; ')); return; }
  if (cmd === 'about') { process.stdout.write(JSON.stringify({ about_me: await about(f['--dir'], { set: f['--set'], clear: f['--clear'] }) }) + '\n'); return; }
  for (const k of ['--from', '--to']) if (f[k] && !isDate(f[k])) throw Error('REPORT_CONFIG_INVALID');
  process.stdout.write(JSON.stringify(await readLog(f['--dir'], { from: f['--from'] || null, to: f['--to'] || null })) + '\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main(process.argv.slice(2)).catch((e) => {
    const code = /^[A-Z_]+$/.test(e.message) ? e.message : 'INTERNAL';
    console.error(code);
    process.exit(code === 'INTERNAL' ? 1 : 2);
  });
}
