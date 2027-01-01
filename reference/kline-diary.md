# K-Line Diary

Use this when the user wants to log today, check today against the Life K-Line, ask about tomorrow, or review a stretch of days. It works for any kind of life or work. Apply the chart line to the user's actual context.

The Life K-Line is the weather: it is calculated from the chart and does not change to match what happened later. The diary records what the user did and decided. Daily checks and later reviews help separate the weather from the user's own choices.

## Ground rules

- The user speaks first. For a check of today, hear what happened before showing the chart lines. The program chooses those lines by a fixed rule, not by matching the user's story. The user decides whether each line rings true.
- Keep four things separate: the chart line, the AI's advice, the user's decision, and the later result.
- Past dates get judgment and comparison only. Advice belongs to future dates.
- Use past dates only for a reverse check. Show what the chart said, ask whether it rings true, then invite one factual note. A `yes` verdict is the user's record, not proof of accuracy.
- Never invent an event or assume the user has a partner or children.
- The diary is private. It stays in `diary/` in the authorized working folder and is never sent to an API. If the user says not to keep an item, remove that one item.
- For money, investing, or trading, discuss only the user's behavior and that day's weather. Do not name assets, recommend what or when to trade, or promise returns. End with: “Your call, your responsibility.”
- Proactively ask whether to log at most once per day. If the user says no, do not ask again that day.

## How to speak with the user

The page is checked by code. Apply these rules yourself in chat:

- Do not use em or en dashes.
- Normal chat formatting is fine. When you show review paragraphs in chat, write them as plain sentences; the `**…**` markers belong in `review.txt` only.
- Never quote chart scores such as “closed at 48.7.” Say tailwind or headwind, and rising or falling.
- Avoid negative-then-praise lines such as “you're not bad at business.” Say directly what the user did well or what to adjust.
- Do not narrate rule hits, permission fixes, retries, or progress such as “the checker flagged this.” Give the finished result.

## Before every diary reply

When the user is in the chart folder and mentions the diary, or opens by describing today, run these without narrating them:

`node <skill-directory>/scripts/life_log.mjs about --dir diary`

`node <skill-directory>/scripts/life_log.mjs open --dir diary --today <YYYY-MM-DD>`

The first command returns the user's occupation, current focus, people they deal with, recording mode, and reminder. The second returns plans whose date has arrived and whose result is still open. If one exists, ask one short question such as “Yesterday you planned to … How did it go?” and close it using the plan-result command below.

Use the clock where the user lives. After midnight but before sleep, “today” may mean the previous calendar day. Ask which date if the event time is unclear.

## First use

1. The folder must contain `kline.json`. If it does not, follow [Life K-Line](life-kline.md) first, including the birth-data consent in `SKILL.md`.
2. Explain in one or two sentences: the user can tell the AI a few things each evening, check two or three chart lines, ask about tomorrow, and build a review over time.
3. Ask these together. Every answer is optional:
   - What do you do? Also record a current focus or the roles of people they regularly deal with when volunteered. Record roles only, such as client, manager, collaborator, or family member.
   - Recording mode: `log as we talk`, `ask me first`, or `don't log`. Default to `ask me first`.
   - Whether they want a local calendar reminder, and at what time.
4. Save one field at a time, for example:

   `node <skill-directory>/scripts/life_log.mjs about --dir diary --set "occupation=florist"`

   `node <skill-directory>/scripts/life_log.mjs about --dir diary --set "recording mode=ask me first"`

   Clear a field with `--clear "current focus"`. Create a reminder with:

   `node <skill-directory>/scripts/life_log.mjs remind --dir diary --time 21:00`

   This creates `diary/reminder-daily.ics`. Tell the user they can double-click it to add it to their own calendar. Xuanji sends no push notification and collects no contact details.
5. Run `node <skill-directory>/scripts/life_log.mjs setup --dir diary`. It creates `AGENTS.md` and `CLAUDE.md` beside `diary/` if they do not already exist. These notes let a new AI conversation continue the diary correctly.
6. Tell the user they can later begin with “log today” or “check today.”

## Each evening: check today

1. Let the user describe the day in their own order.
2. Organize it into separate events, one area each: `career`, `money`, `love`, `people`, `family`, `health`, `mood`, `study`, `travel`, `expression`, or `other`. Ask no more than two or three short questions about what happened and the outcome. Do not reveal the chart lines yet.
3. Follow the recording mode. Log one event per command:

   `node <skill-directory>/scripts/life_log.mjs add --dir diary --date <date> --what "what happened" [--decision "the user's decision"] [--area career] [--source "user said"] --feel good|bad|none [--size small|medium|big] [--when morning|afternoon|evening|"all day"]`

   Choose `--feel` and `--size` yourself, following **Label each event** below. Never ask the user to rate the day or pick a size. The program turns the labels into a score with fixed weights and draws that day's “as you lived it” bar.

   A remembered span can use `--until <date>` for up to 31 days. If the user tracks whether they followed a personal rule, use `--kept followed|skipped|unsure`. After saving, show the exact logged sentence in one line, then say in one sentence how you labelled the day and ask whether that is off, for example “I logged this one as a big good thing. If that is off, tell me and I will change it.” Never report a score. If the user says it is off, change it without arguing: `node <skill-directory>/scripts/life_log.mjs tag --dir diary --id entry_… --feel good|bad|none [--size small|medium|big]`. Remove an unwanted item with `remove --dir diary --id <id>`.
4. Get today's fixed lines:

   `node <skill-directory>/scripts/life_review.mjs --kline kline.json --day <date>`

   Show each returned line exactly as printed, with its system and area. Ask “Does it ring true?” and accept `yes`, `partly`, or `no`. Save the user's own verdict and optional note:

   `node <skill-directory>/scripts/life_log.mjs check --dir diary --date <date> --said "exact chart line" --sys BaZi --area money --verdict yes [--note "the user's note"]`

   If the answer is ambiguous, ask which verdict they mean. Never decide for them. A line shown in advance is tracked separately from a line first seen after the day.
5. Finish today's check before talking about tomorrow. Then give one useful closing sentence: today's tailwind or headwind and rising or falling direction, plus one preparation for tomorrow. If you show one of tomorrow's exact lines, mark only that line as seen:

   `node <skill-directory>/scripts/life_log.mjs seen --dir diary --date <tomorrow> --said "exact chart line"`

   You may mention how many days were logged this week using `list --from <Monday> --to <today>`. Do not report counts of entries or checked lines in the closing sentence.

## Label each event

Label from the user's own words, and do it before you look at the chart lines. Once you have seen the chart, do not go back and change a label; change it only when the user says it is off.

**Good or bad** follows how the user felt:

- Just being busy, resting, a meal with someone and no feeling mentioned, or something proposed but not settled is `--feel none`, with no size.
- Being worn out by an event belongs to that event; do not log it separately. Log the body on its own only when the user felt unwell in itself.
- If you cannot tell, use `none`. Do not guess, and do not press for feelings.

**Size**: read from the top and stop at the first match:

- **big**: it affects a month or more of income, whether they keep a job, where they live, an important relationship, or a serious health matter; or something they worked on for days got its result today (check the last few days of entries).
- **medium**: it took most of the day, or they used very strong words, or it will still be on their mind after tomorrow.
- **small**: everything else.

## When the user brings up a past year

When the user says something like “2018 was the hardest” or “that was the year I earned the most,” ask once whether to mark it on the yearly chart. Log it only if they agree, one event per year:

`node <skill-directory>/scripts/life_log.mjs year --dir diary --year 2018 --what "their own words, one sentence" --short "16 characters or fewer" --feel good|bad --size small|medium|big`

- big: they call it the best or the worst year. medium: it took up most of the year, or it is still on their mind. small: everything else.
- Take `--short` from their own words. Afterwards, say which years you marked.
- Log only what they bring up. Do not use highs and lows on the chart to ask what happened in a given year.

## When the user asks about tomorrow

1. Run `life_review.mjs --kline kline.json --day <tomorrow>`.
2. Start with tomorrow's weather: tailwind or headwind, rising or falling. Apply the line to the user's occupation and the task they named. Describe preparation, not a guaranteed event.
3. Evaluate the plan: which step matches the weather, what needs care, and one practical adjustment. The user makes the decision.
4. Save the three parts separately. The command also stores the fixed chart lines:

   `node <skill-directory>/scripts/life_log.mjs plan --dir diary --date <tomorrow> --plan "the user's plan" --advice "one or two sentences" --kline kline.json`

   If there is no plan yet, use `--plan "not decided yet"`.
5. After that date, ask whether they followed it and how it went. Then ask whether they agree with that result and what they would change next time. Record their words:

   `node <skill-directory>/scripts/life_log.mjs plan --dir diary --id plan_… --did followed|skipped|changed --result "one sentence" --own agree|disagree|unsure [--next "what to adjust next time"]`

   If the user agrees with part of the result and not another part, record `--own disagree`, put the part they agree with in `--result`, and put what they will change in `--next`. If they are unsure, record `unsure`; do not decide for them.

   Keep agreed adjustments, revisit disagreed ones, and never choose the verdict for the user. Then continue with the normal evening check.

## Review a stretch

The user chooses the interval. If they have not chosen one, a weekend, month end, birthday, or major chart-cycle change is a reasonable time to offer a review once.

The review helps the user see themselves and plan the next stretch. Match counts are supporting context only. The six review paragraphs, in text-file order, are: One line; Weather and you; Your patterns; Breakthrough; The next stretch; What you adjusted. The page displays them at the top in this order: One line; Breakthrough; The next stretch; Your patterns; Weather and you; What you adjusted.

The page also shows diary thickness:

- 7 days: “your first weekly review and first breakthrough”
- 30 days: “patterns confirmed; see which parts of the chart fit you best”
- 90 days: “your own forecast: reminders built on your patterns”
- 365 days: “your yearbook: how you dealt with the world this year”

Workflow:

1. Build the private review data. Up to three months uses daily bars, up to two years uses monthly bars, and longer intervals use annual bars. The maximum is three years.

   `node <skill-directory>/scripts/life_review.mjs --kline kline.json --log diary --from 2026-11-01 --to 2026-11-30 --out review.json`
2. For `days_to_ask`, show one or two chart lines first and ask whether they ring true. If the user adds what happened, log it and rebuild `review.json`.
3. Build the writing prompt:

   `node <skill-directory>/scripts/life_brief.mjs --review review.json --out review-prompt.md`
4. Write exactly six paragraphs in the required text-file order and save them as `review.txt`, with a blank line between paragraphs. Each paragraph is at most 150 words. Use `**…**` for emphasis in this file only.
5. Build the offline page:

   `node <skill-directory>/scripts/life_page.mjs --review review.json --conclusions review.txt --out kline-diary-review.html`

   The conclusions may instead come from standard input with `--conclusions -`. If the command prints `REPORT_RULES_FAILED`, revise only the paragraphs named by `RULE` and rerun with the same output path. No page is written on failure. Omitting `--conclusions` creates the page with empty review slots.
6. If the user wants diary days on the Life K-Line, run:

   `node <skill-directory>/scripts/kline_build.mjs --kline kline.json --log diary --out life-kline-with-diary.html`

   Keep `--parts kline-parts` if the original Life K-Line used commentary. Only days with a big event get a small gold dot. Opening any logged day shows two bars side by side, “From your chart” and “As you lived it,” the seven days around it, and that day's events, plans, results, and checked lines. Past years the user talked about get a gold dot and a short label on the yearly chart.

## What the review numbers mean

- `lived`: the bars worked out from the user's own labelled events, on the same scale as the Life K-Line, where 50 is the baseline. There are four kinds of day: up in a headwind, up in a tailwind, down in a tailwind, down in a headwind. If they do not line up with the weather, say so plainly and do not defend the chart. The scores are for you to read, not to report. Older entries without labels are left out.

## Local files

`diary/` contains one private JSON file per event, past year, rule, checked line, future plan, or seen marker, plus `about-me.json` and `reminder-daily.ics`. `review.json`, `review-prompt.md`, `review.txt`, and `kline-diary-review.html` are the user's private review files. Tell the user where they are stored. Never upload them and never promise automatic deletion.

## Error codes

| Code | Meaning | Response |
|---|---|---|
| `LOG_ENTRY_INVALID` | A wrong label (neutral events take no size; good or bad needs one), `--short` over 16 characters, invalid date, area, verdict, result value, empty text, or text over the limit | Correct the named command input |
| `LOG_ID_INVALID` | Invalid ID or the file is not private | Run `list` to get the ID |
| `LOG_DIR_INVALID` | The diary path is missing, not a directory, or is a symlink | Use the actual `diary/` directory |
| `LOG_INVALID` | Diary contents do not match the schema | Use the directory written by `life_log.mjs` |
| `KLINE_INVALID` | `kline.json` is invalid | Fetch the Life K-Line again |
| `REVIEW_INVALID` | The input is not the preceding review output | Re-run the steps in order |
| `REPORT_CONFIG_INVALID` | Invalid flags, dates, date order, or interval over three years | Correct the command |
| `DAY_NOT_IN_KLINE` | The requested day is outside this file's daily bars | Fetch a current Life K-Line |
| `REPORT_RULES_FAILED` | One or more review paragraphs violate the English review rules | Revise only the listed paragraphs |
| `OUTPUT_EXISTS` | The output already exists | Use a new filename; never overwrite |
| `PRIVATE_FILE_INVALID` / `PRIVATE_CREATE_FAILED` | A private input is unsafe or a private output cannot be created | Use the preceding private file or another writable folder |
