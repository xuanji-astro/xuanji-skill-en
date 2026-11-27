# Zi Wei Dou Shu chart, focus reports, and pair reading

Use this for requests about Zi Wei Dou Shu, Life Palace stars, current decade cycles, or the four transformations. Generate chart and data first; interpretation happens in conversation.

## Obtain data

A known birth time is required because the Life Palace depends on it. Use the same consent as a personal profile.

Create `ziwei_request.json` privately with only `date`, `time`, `city`, `gender`, and optional `time_source`/`time_precision`. Do not include calibration answers.

```sh
node <skill-directory>/scripts/client.mjs ziwei --input ziwei_request.json --output ziwei.json
```

The server controls the calculation conventions. Do not alter true-solar-time, late-Zi-hour, lunar-year, or leap-month handling. If `time.near_boundary` is true and the time is not from a birth certificate, explain that the Life Palace may shift and offer `reference/rectification.md`.

## Build the English chart package

```sh
node <skill-directory>/scripts/en/build_ziwei.mjs --ziwei ziwei.json --out ziwei-chart.html --pdf ziwei-chart.pdf --pack ziwei-data.txt --zip ziwei-chart.zip --translations translations.json
```

`--translations` is optional when the built-in glossary covers all source strings. The ZIP contains the HTML, PDF when available, and English data pack.

- `ZIWEI_TIME_UNKNOWN`: explain that a complete chart requires birth time.
- `OUTPUT_EXISTS`: choose new filenames.
- `TRANSLATION_MISSING`: add reviewed translations and rerun.
- `REPORT_INCOMPLETE` or `ZIWEI_INVALID`: deliver no partial package.

The report includes twelve palaces, major/minor stars, brightness, birth/decade/annual transformations, cycle tables, and chart metadata. The data pack omits raw birth date, clock time, and lunar date, but remains sensitive derived information.

## Conversation reading

Read `ziwei-data.txt` first, then consult `ziwei.json` for details. Do not calculate missing stars, palaces, transformations, or dates yourself.

Name the palace and star before explaining the person's experience. Include brightness and transformations directly; explain them in plain English. Do not turn fall or challenging markers into frightening predictions.

1. Life Palace: major stars, brightness, cardinal triangle, Body Palace, and birth-year transformations. An empty Life Palace borrows the opposite Travel Palace's major stars with the borrowing made explicit.
2. Cardinal triangle: Life, Wealth, Career, and Travel operate together. Apply the same approach to whichever palace the user asks about.
3. Four transformations: Hua Lu = flow and resources; Hua Quan = responsibility and direction; Hua Ke = expression and visibility; Hua Ji = concern and friction. Hua Ji is not a disaster.
4. Current period: current decade cycle and annual palaces/transformations. Monthly entries marked `past` are not future windows. Never guarantee an event on a specific day.
5. Challenging and minor stars are modifiers, not verdicts. Do not sell charms, rituals, renaming, objects, or other remedies.
6. When combining systems, keep shared evidence and genuine disagreement clear.

## Focus reports

Topics:

- `ming`: Life Palace — who you are.
- `fuqi`: Partnership Palace — relationship patterns.
- `caibo`: Wealth Palace — earning patterns.

Create `ziwei_report.json` privately with schema `xuanji.ziwei_report/0.1`. Include cover, one-line conclusion, three glance points, sections, current decade plus three annual entries, one or two expert perspectives, a memorable sentence, a return message, and three follow-up questions.

English section titles must remain in this exact order:

- `ming`: `Core pattern`, `How you act`, `Relationships`, `Best use`, `Watch for`.
- `fuqi`: `Who you may love`, `How you show up in relationships`, `Where friction arises`.
- `caibo`: `Where your money comes from`, `How you earn`, `Financial friction`.

Each section contains three to five substantial English paragraphs and one to four basis entries. Basis values `{palace,stars}` retain canonical Chinese palace and star identifiers so the builder can verify them against the chart; they are localized in the final report. The stars must actually occupy the stated palace.

Use `translations` for free-form Chinese source text. Build one topic at a time:

```sh
node <skill-directory>/scripts/en/build_doc.mjs --kind ziwei --ziwei ziwei.json --report ziwei_report.json --out ziwei-focus.html --pdf ziwei-focus.pdf
```

## Pair reading

Obtain separate consent and entitlement for both people. Calculate two ordinary Zi Wei charts, then compare locally:

```sh
node <skill-directory>/scripts/client.mjs ziwei --input ziwei_a_request.json --output ziwei_a.json
node <skill-directory>/scripts/client.mjs ziwei --input ziwei_b_request.json --output ziwei_b.json
node <skill-directory>/scripts/ziwei_pair.mjs --a ziwei_a.json --b ziwei_b.json --out ziwei_pair.json
```

Use the returned overlays, signals, shared stars, and limits. Keep the direction of each overlay clear: source person, source palace, target person, target palace. Do not turn an overlay into a claim about the other person's motives or a relationship outcome.

Do not add scores, invent flying transformations, or select arbitrary cycle years. Empty-palace borrowing must preserve its source; when borrowing is unavailable, say so. Pair reading is conversational only, with no HTML/PDF compatibility report.

## Field limits

The English checker scales each field's Chinese limit to three times as many characters (spaces not counted) and counts words for minimum depth. Cover lines follow `reference/glossary.md` (exactly three lines, the second 8–24 words, no technical terms). When a build stops, `REPORT_RULES_HINT` names the rule and field, `REPORT_INCOMPLETE_HINT` names fields that did not reach the page, and `TRANSLATION_MISSING_ITEMS` lists strings to translate.
