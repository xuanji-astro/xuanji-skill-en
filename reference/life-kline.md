# Life K-Line

Combine four systems—BaZi, Zi Wei Dou Shu, Western astrology, and Vedic astrology—into a candlestick-style chart scored from 0 to 100 across time. `50` marks the person's lifetime baseline (`Baseline (50)` on the page). Scores above 50 sit in the `Tailwind zone`; scores below 50 sit in the `Headwind zone`. A `Rising` candle is higher than the previous bar; a `Falling` candle is lower than the previous bar.

Timeframes run from `Decade` (10 years), `1Y`, `1M (solar-term month)`, `1W`, `1D`, and `2h` (double-hour) down to `15m`, `5m`, `1m`, and `1s`…`45s` (the finer timeframes down to the second are computed live in the page from the chart). Clicking any bar opens the side panel (below on mobile) explaining what may come up during that window and which systems point to it.

The output is a self-contained HTML file that opens offline on phone or desktop with familiar charting controls (drag, zoom, switch timeframe, switch range, crosshair). Any day in a lifetime can be zoomed down to the second, and the file continues to work years later.

## When to offer

When the user asks for a "Life K-Line", "life trajectory", "which years rise or fall", "a stock-style chart of my life", or discusses ups and downs, cycle shifts, or when to push versus pace themselves, mention once per conversation that you can generate one.

A birth time is required. If birth time is unknown (`time` is `null`), the chart cannot be built: tell the user plainly that without a birth time the layers down to the double-hour cannot be calculated, so a Life K-Line cannot be generated, and offer to rectify their birth time first.

Do not draw a chart for a child under 14, even when a parent asks (the command stops with `CHILD_UNDER_14` and sends nothing). Say: “Come back when they are a little older.” Do not change the birth date to try again.

## Explain birth-time rectification first

Order: explain rectification first and let them choose. Once they say to draw now, or come back with a rectified time, give the consent text in the next section and wait for their answer. Ask in two separate turns, not one.

The finer timeframes (`15m`, `5m`, `1m`, `1s`…`45s`) depend on an accurate birth time. Generating the chart first and rectifying later means running everything twice, costing the user extra time and tokens. Unless the user's birth time was already chosen on Xuanji's rectification tool (they pasted back the site's confirmation message in this conversation), explain the tradeoff once before fetching data and let them choose:

> The Life K-Line runs from one bar per decade down to one bar per second. The finer timeframes depend on an exact birth time, so rectifying first lets us build it cleanly in one pass:
> - A few minutes change more than you might expect: on a sample chart we measured, shifting the birth time by 7 minutes changed the underlying evidence on 27 of the ~30 key bars; crossing a double-hour boundary changes annual and monthly readings too.
> - Cycle-shift dates move as well: on the same chart, 7 minutes earlier shifted Vedic dasha transition dates by 11 days overall; 10 minutes later shifted them by 16 days.
> - Rectifying to the second unlocks the `15m`, `5m`, `1m`, and `1s`…`45s` timeframes: you can see which 15-minute window leans toward a tailwind, which 5 minutes feel heavier, and down to the exact second which influence takes over and when it hands off.
>
> To rectify, open this link, log in, and go straight to the rectification tool (note: the site is in Chinese). It takes a few minutes and gives you a confirmation message to paste back here so I can draw everything in one pass: https://xuanji-astro.com/dangan.html?cal=kline
> Or we can draw it now with the finer timeframes locked, and unlock them later if you decide to rectify.

If they rectify and paste back the confirmation message, get consent as described in the next section, then follow step 1 of "When the user returns from rectifying" below and pass `--calibrated` on the first build. If they want to proceed now, continue normally and do not bring it up again in this conversation.

## What to collect

The Life K-Line is calculated on a server in the United States. Before drawing, give the Life K-Line consent text in `SKILL.md` and wait for the user to agree, even if they already agreed to a standard chart.

Also ask where they **currently live** (if different from their birthplace):

“Double-hours, planetary hours, and the Ascendant shift with location—would you like those calculated for where you currently live, or kept at your birthplace?”

Include current-residence fields only if they agree.

## Obtain data

1. Privately create `kline_request.json` per Step 2 of `SKILL.md`: include the birth fields from `profile` (`date`, `time`, `city`, `gender`, `time_source`, plus `time_precision` if present), add `tz` (the IANA time zone for where they currently live, e.g., `Asia/Shanghai`, `America/Los_Angeles`), and optional `now_city` or `now_place: {lat, lon}`. Do not include `year`. If they rectified earlier, use the time from `request_cal.json`.
2. Tell the user first: “The server takes a minute or two to compute, and longer when there is a queue.” Then run:

```sh
node <skill-directory>/scripts/client.mjs kline --input kline_request.json --output kline.json
```

The server processes one request at a time and queues incoming jobs while printing progress:
- `KLINE_QUEUED ahead=2 eta_sec=240` means 2 jobs ahead, roughly 4 minutes.
- `KLINE_RUNNING eta_sec=60` means your job is running, roughly 1 minute.

Give a brief one-sentence update when the status changes (e.g., “There are 2 people ahead of you, about 4 minutes.” / “Yours is running now, about 1 minute.”); do not echo every line. The command waits up to 20 minutes. If it returns `KLINE_STILL_RUNNING`, tell the user the server is still computing and run the exact same command again in a few minutes—it resumes waiting on the same job without re-queuing. `API_UNAVAILABLE` means the server is busy or this attempt failed; try again in a few minutes.

`TZ_ASK_FIRST` means this computer's time zone does not match `tz` in the request; nothing was sent. Ask where they live now and set `tz` to match. Once you have asked and `tz` is where they live, run the same command again with `--tz-asked yes` at the end. Do not add it without asking.

When `RESULT_SAVED` appears, move on. `kline.json` is over 10 MB (every day of a lifetime and every minute for the days ahead); do not read it directly—the scripts below extract what you need. If `status` is `time_unknown`, respond as described under "When to offer". For any other failure code, follow error handling in `SKILL.md`.

## Write the readings (four files)

Every bar on the page has text when clicked: bars without custom copy use template-generated readings; the ~30 most important bars are written by you for specificity.

1. List the bars to write:

```sh
node <skill-directory>/scripts/kline_brief.mjs kline.json
```

This lists four files and each bar's `key`, `label`, and status (`Past`, `Current`, `Ahead`):
- `01-dayun.json`: every decade cycle
- `02-years.json`: 3 years back through 7 years ahead
- `03-months.json`: 6 solar-term months starting from this month
- `04-days.json`: 7 days starting today

2. Write one file at a time. Inspect its bars and underlying factors (read this output once; never read `kline.json`):

```sh
node <skill-directory>/scripts/kline_brief.mjs kline.json --part 01-dayun.json
```

`BRIEF_LONG` means the part is too long to read at once: add `--out brief-01-dayun.json` (use the name of the part you are reading) to save it in the current folder and read it in pieces. Do not put it in `/tmp`.

Follow the guidance, JSON shape, and English word limits returned by `kline_brief.mjs` (converted from the Chinese character limits at roughly Chinese characters ÷ 1.6). Each entry in `items` provides the bar's status (`Past`, `Current`, or `Ahead`, computed from today), life stage, composite and previous-bar scores, four-system scores, relocation signals, and raw factors from each system (terms kept as returned). `01-dayun.json` also provides candidate years within each decade (`bestYears` / `hardYears`), `02-years.json` provides candidate months (`bestMonths` / `hardMonths`), and `03-months.json` provides candidate days (`bestDays` / `hardDays`).

Each file has the shape `{"<key>": {...}, ...}`. Copy every `key` verbatim and do not skip any bar. Create the `kline-parts` directory and create each of the four files privately using `create_private_json.mjs` per Step 2 of `SKILL.md` (for example `kline-parts/01-dayun.json`). Write all four files before building the page.

### Part JSON keys

Write these English keys exactly; the build step converts them for the page.

| Key | Notes |
|---|---|
| `mainLine` | Headline summary of the bar |
| `events` | Array of specific event entries |
| `tag` | Short category label (see examples below) |
| `takeaway` | Concrete life takeaway for an event |
| `goodFor` | Practical use (`Current` / `Ahead` only) |
| `watchFor` | What to guard against (`Current` / `Ahead` only) |
| `checkAgainst` | Checkable life echo (`Past` only) |
| `evidence` | Cross-system backing keyed by system |
| `systems` | Per-system summaries keyed by system |
| `plain` | Plain-English summary inside `systems.<System>` |
| `terms` | Technical factors inside `systems.<System>` |
| `bestYears` / `hardYears` | Items use `year` |
| `bestMonths` / `hardMonths` | Items use `month` |
| `bestDays` / `hardDays` | Items use `day` |
| `BaZi` / `ZiWei` / `Western` / `Vedic` | Keys inside `evidence` and `systems` |

Tag examples for `tag`: `Work`, `Income`, `Relationships`, `Home`, `Health`, `Learning`, `Friends`, `Travel`, `Moving`, `Speaking`, `Mood`.

### Writing rules

1. **Concrete life over dictionary glosses**: Ground every `takeaway` in real situations—what happens, in what setting, with whom, and where money comes from or goes. Keep technical terms (star names, palace names, Ten Gods, Four Transformations, clashes/combinations, aspects, decade/annual cycles, house numbers) strictly inside `evidence` and `systems.<System>.terms`. Never put technical terms in `mainLine`, `takeaway`, `goodFor`, `watchFor`, `checkAgainst`, or `systems.<System>.plain`.
2. **Cross-system backing**: In `evidence`, list which of `BaZi`, `ZiWei`, `Western`, and `Vedic` point to that event—one brief clause per system using the exact terms from the factors. Leave uninvolved systems empty rather than writing "no clear signal." If systems point in opposite directions, state that plainly.
3. **Scores set tone, never luck**: Use the score and its change from the previous bar only to calibrate tone (more openings vs. more effort required); do not cite numbers in every line. Call the 50 line `Baseline (50)` (not "moving average" or "average line"). Never frame periods as good or bad luck—never use `lucky`, `unlucky`, `auspicious`, `inauspicious`, `fortunate`, `unfortunate`, `doomed`, `cursed`, `bad luck`, `misfortune`, or catastrophe wording.
4. **Show both sides naturally**: Address both what opens up and what it costs, focusing on the one or two points that matter most rather than attaching a "flip side" to every item. Do not write the cliché "two sides of the same coin."
5. **Gentle health notes**: Health reminders are welcome when grounded in the factors, phrased calmly around rest, pace, and routine—never alarming, never diagnostic, and never naming diseases.
6. **Tendencies, not predictions**: Use `tends to`, `may`, `is suited to`, `is worth watching for`. Never write `will happen`, `guaranteed`, `destined`, or `fated`.
7. **Plain, concise English & limits**: Write warm, direct, short sentences—one clear idea per sentence—and stay within the English word limits reported by `kline_brief.mjs` (roughly Chinese character limits ÷ 1.6; exceeding them fails the build). Avoid "not X, but Y" phrasing, mystical hype (`accurate`, `precise`, `mystical`, `proxy`), and filler. Whenever naming a double-hour, include the clock hours, e.g., `Hai double-hour (20:40–22:40)` or `Wu double-hour (around 11:00–13:00)`.
8. **Highlight key phrases**: Wrap the single most important phrase (roughly 2 to 5 words) in `mainLine` and each `takeaway` with `【】` (at most once per sentence); the page displays it in the accent color.
9. **No invention, varied rhythm**: Do not invent anything absent from the factors, and vary phrasing across bars so each window reads distinctly.
10. **Relocation, travel, and moving**: Check the bar's relocation signals:
    - 3+ systems: may have its own event (`tag`: `Travel` or `Moving`).
    - 2 systems: may mention short trips, business travel, or handling matters away from home, without claiming an international move.
    - 1 or 0 systems: do not write a standalone travel/moving event.
11. **Match the life stage**: School-age bars focus on studies, exams, teachers, and classmates; later bars focus mainly on work and livelihood. When a bar straddles school and work: for `Past` bars, pick the path most supported by the factors and state it directly; for `Current` or `Ahead` bars, cover both (“If you are still in school…; if you are already working…”).
12. **Do not assume marriage, partner, or children**: Never assume the user has a spouse, partner, or children. For child-related factors, lead with creative work, projects, people you mentor or manage, romance, or hobbies; if mentioning children at all, write `"if you have children"`. For relationships, use `partner`, `someone close to you`, `someone you care about`, or `collaborator`—never `husband` or `wife`.
13. **Follow bar status (`Past` / `Current` / `Ahead`)**:
    - **`Past`**: Judgment and checkable life-echoes only—no advice anywhere. `mainLine` and `takeaway` state directly where the period most likely landed. Each event includes a one-sentence `checkAgainst` describing a concrete milestone they can verify (graduating, moving, changing cities, switching jobs, starting a new skill, ending a collaboration, a tighter stretch with cash flow, tension at home), drawn only from events backed by 2+ systems (3+ for travel/moving). Leave `goodFor` and `watchFor` empty, and include no advisory language anywhere. Never invent names of people, schools, degrees, companies, or amounts.
    - **`Current`**: First judge where the period lands, then give guidance (`goodFor` and `watchFor`). In `01-dayun.json` for the current decade, write `takeaway` on already-past years in `bestYears` / `hardYears` as judgment rather than advice.
    - **`Ahead`**: Focus on guidance—where momentum opens up most easily and where not to overcommit.
14. **Use exact transition dates**: When factors specify a transition date or clock time (e.g., `2014-09-26` or `15:40`), use that exact date or time in prose (`starting September 26` for years/months; exact day or hour for days/hours) rather than vague phrasing like “early spring” or “later in the year.”
15. **Vedic KP houses**: When Vedic factors use KP house notation (sitting in a house / carrying houses), preserve that exact phrasing (`in house X`, `carrying house Y`) in `evidence` and `terms`—do not change it to "lord of house X." Never put house numbers in plain-English prose; translate them into daily life (houses 2, 6, 10, 11 → work and income; 3, 9, 12 → leaving home, distance, travel; 5, 8, 12 → drain and expenses; 2, 7, 11 → collaboration and relationships; 4, 11, 12 → housing and property).
16. **One event, one home**: Expand on each topic inside a single `events` entry per bar; elsewhere in the same bar, mention it at most once in passing.
17. **No trading or market advice**: The Life K-Line borrows a charting interface to talk about daily life, not markets. In readings, never mention stocks, funds, or cryptocurrencies, and never use trading terms (`buy`, `sell`, `go long`, `short`, `position`, `entry`, `exit`, `stop-loss`, `target price`, yield). (Interface labels like `Watchlist`, `Indicators`, `Candles` are chart terminology only.)
18. **Two kinds of day must be named**: On daily bars, the build rejects a reading that leaves these out:
    - The Vedic factors include `Naidhana`: the most demanding of the nine nakshatra days. Write `Naidhana` in the Vedic `evidence`, and say in `mainLine` or a `takeaway` that the day takes more effort or meets resistance.
    - The Vedic factors include `Transiting Moon is in House 8 from the natal Moon`: say in `mainLine` or a `takeaway` that they may feel tired or low, and suggest resting earlier.

## Build the page

```sh
node <skill-directory>/scripts/kline_build.mjs --kline kline.json --parts kline-parts --out life-kline.html
```

The script applies mechanical fixes first, then validates bar by bar:

- `PART_INVALID <file> <key> <issue>`: fix only the listed bars; do not rewrite passing bars. Nothing is written when validation fails—rerun the same build command once fixed.
- `PART_MISSING_OR_PRIVATE <file>`: the file is missing or was not created privately with `create_private_json.mjs`; create it properly.
- `REPORT_RULES_FAILED`: summary line when any rule check fails.
- If a single bar fails twice after edits, set that bar's value to `null` so the page falls back to template-generated copy instead of blocking the build.
- `REPORT_SAVED`: the page is built; the next line `READINGS n` shows how many custom bars were merged. Run the birth-data check per Step 6 of `SKILL.md`:
  ```sh
  node <skill-directory>/scripts/check_report.mjs --request kline_request.json --report life-kline.html
  ```
  It prints nothing when it passes.
- `FOLDER_NOTE`: two short notes, `AGENTS.md` and `CLAUDE.md`, were added next to `kline.json`. They mark this as the user's chart folder, so their AI knows how to continue the diary in a new conversation. Existing files are left alone. If the user asks, tell them this; they can delete both.
- `OUTPUT_EXISTS`: pick another filename (e.g., `life-kline-2.html`) and rerun; never delete or overwrite an existing file.
- `KLINE_INVALID` or `REPORT_INCOMPLETE`: deliver nothing; follow Step 6 of `SKILL.md` to refer the user to support.
- If the user prefers not to wait for custom readings, omit `--parts` to generate a complete page using template-generated copy for every bar.

If the user rectified their birth time on the site (`time_precision` is `second` or `minute`), add `--calibrated second` (unlocks `15m`, `5m`, `1m`, and `1s`…`45s`) or `--calibrated minute` (`1s`…`45s` remain locked). Omit `--calibrated` if they did not rectify on the site.

Do not generate a PDF for the Life K-Line (it is an interactive HTML page).

## How to hand it over

Deliver `life-kline.html` and note that it opens directly on phone or desktop with no internet connection needed. Tell the user that on first open the page walks them through Lesson 1, `Understand today` (find today's candle, check whether it sits above or below the baseline, open a candle to read what it says, switch the timeframe to look further out, come back tonight to compare). Three more lessons follow: `Read a single candle` (open, high, low, close, body and wicks, bullish and bearish, volume), `The tools on the left` (`Everyday tools` on a phone), and `More tools` (visible range, chart type, layouts, heatmap, seasonals, theme and snapshot, each tried by hand); they can pick any lesson at the top of `How to read this chart`. So keep your own tour short:

- Use the bottom bar to switch the range (`1D`, `5D`, `1M`, … `All`), and the top-left selector (`1D ▾`) to switch timeframe (`Decade`, `1Y`, `1M`, `1D`, `2h`, …). Click any candle to read what may come up in the right-hand panel (below on mobile).
- The dashed center line is `Baseline (50)`. The tag on the first line above the chart says `Tailwind zone` or `Headwind zone`. The four rows under `Four systems` in the watchlist show each system's score, and themes backed by multiple systems appear first.
- `Compare` (the plus button) lays another line over the yearly chart in orange: Bitcoin by calendar year, or one of 167 public figures matched by age. For a public figure, the row above the chart says what they were doing at the age the reader is looking at, and `You & …` opens a shareable card showing where the two charts match and where they differ. This is for fun. The Bitcoin line comes from a birth chart, so never read it as a price or use it to say when to trade. For most public figures only the birth date is public, so the page compares BaZi alone.
- Four tabs run along the top. `K-Line` is this chart. `Fundamentals` covers the person: their type, the lane that suits them, where they are in their cycle, wealth tier, and the years their vault opens. `Research` holds nine short cards, one topic each: overview, how they trade, personality, career, space and direction, money, relationships, body, family and friends. The notes in parentheses are chart evidence, and an underlined year jumps back to that year on the chart. `My Cards` saves each card as an image to post or keep. Select a year, month, day, double-hour, or 15-minute bar and it also carries a `Money Luck` block: it reads `Hot Streak` only when at least two of the four systems point to money coming in, and it adds a reminder to hold on to some of it. If they ask about money luck, relay that block. Do not say how much they could make or what to buy.
- `15m`, `5m`, `1m`, and `1s`…`45s` start locked because shifting a birth time by even a few minutes replaces those bars completely. Click `Rectify your birth time on Xuanji` on a locked timeframe to open the rectification page after login (the site is in Chinese). Once you pick a time, click `复制给你的 AI` (Copy for your AI) and paste that message back here. I will redraw the chart with the new time and unlock the finer timeframes, following “When the user returns from rectifying” below.

Close with the page's disclaimer: “This content is generated by AI for self-reflection and entertainment, not as a basis for real-life decisions.” Never call it “accurate” or a “prediction.” If the user asks about buying, selling, or market moves using the K-Line, explain plainly that this chart covers everyday life rhythms, not financial markets.

The tutorial ends by inviting the user to come back tonight and check today. If they want to, follow [K-Line Diary](kline-diary.md): hear their day first, log it, then show the fixed chart lines. When rebuilding a Life K-Line after diary entries exist, `kline_build.mjs --log diary` marks days with a big event with small gold dots; every logged day still opens to what the user wrote.

## When the user returns from rectifying

When they paste back the site's confirmation message (containing the rectified time and window, e.g., `10:55:07` from `10:54:33–10:55:42`):

1. Privately create `kline_request_cal.json` per Step 2 of `SKILL.md`: copy `kline_request.json` (or build it from `profile` and `tz` if no chart was drawn yet), replace `time` with the rectified time, and set `time_source` to `family_clear`. Keep seconds when given (`10:55:07`) with `time_precision: "second"`; for `HH:mm`, set `time_precision: "minute"`. Do not overwrite the original request file.
2. Run:

```sh
node <skill-directory>/scripts/client.mjs kline --input kline_request_cal.json --output kline_cal.json
```

(Takes 1–2 minutes or queues; report progress as in "Obtain data".)

3. **Build the fast version first** without custom readings:

```sh
node <skill-directory>/scripts/kline_build.mjs --kline kline_cal.json --out life-kline-rectified.html --calibrated second
```

(Use `--calibrated minute` if precision is minute-only.) Run `check_report.mjs` with `--request kline_request_cal.json` and deliver it. The finer timeframes are now unlocked (down to `1s`…`45s` for `second`), using template-generated copy—fast and light on tokens.

4. When handing it over, say: “Changing your birth time shifts the underlying factors on nearly every bar, so the earlier custom readings no longer match. This file uses the fast built-in readings. If you would like me to rewrite the ~30 key bars for your rectified time, it takes about ten minutes—just let me know.” Only rewrite if asked: rerun `kline_brief.mjs kline_cal.json`, write the four files into a new directory `kline-parts-cal`, and run:

```sh
node <skill-directory>/scripts/kline_build.mjs --kline kline_cal.json --parts kline-parts-cal --out life-kline-rectified-2.html --calibrated second
```

(Use `minute` for minute-only precision, and pick another filename if that one already exists.)

5. If the user rectified *before* any chart was drawn (no prior file exists), ask normally after Step 3 whether they would like custom readings for the ~30 key bars, just like a first-time run.

If the user gives a new birth time on their own without using the site's rectification tool, rebuild normally (`kline_request_cal.json` with `time_source` reflecting how they know it) and omit `--calibrated`.

If they click a specific bar and ask follow-up questions, answer from that bar's reading and evidence; to examine a particular year or month in depth, generate an [annual report](year.md).
