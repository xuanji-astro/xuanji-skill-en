# Multi-system English report

Use this when the user wants BaZi, Western astrology, Vedic astrology when available, and Core Pattern to address one question separately. Do not use it to duplicate the integrated personal report.

## Obtain data

A personal `profile.json` is required. For a year-specific question, also obtain `year.json` using `reference/year.md`.

Create `xuanji_request.json` with birth fields plus `"kind":"fenshu"` and `"theme"`. `theme` is a canonical enum value and stays exactly as listed (the API rejects English words). Use `"year"` (plus `"year"`: the integer target year, and `"tz"`) for an annual question; otherwise send the closest area:

| `theme` | Area |
|---|---|
| `事业认可` | career recognition |
| `钱` | money |
| `感情` | relationships |
| `家庭` | family |
| `工作` | work |
| `迁移远方` | travel, relocation, perspective |
| `自我` | self |

```sh
node <skill-directory>/scripts/client.mjs xuanji --input xuanji_request.json --output xuanji_fenshu.json
```

The response indicates shared timing and the nearest important window. Do not infer or explain hidden selection logic.

## Report design

1. Cover: three English lines, concise evidence, the user's original question, one-sentence answer, and one short line from each system.
2. At a glance: a matrix comparing exactly three aspects of the question across the systems, followed by recommended steps and a ladder diagram.
3. Separate views: every system uses the same section sequence:
   - How this system reads you.
   - Its conclusion.
   - Evidence in plain English.
   - Timing it can support.
   - What to use and what to avoid.
   - What this system is best suited to read.
4. Comparison without forced judgment: shared themes, genuine differences, and two or three events the user can check.
5. Xuanji view: where agreement deserves more weight and which side the returned view supports when systems differ.
6. Three follow-up questions and the standard closing.

BaZi is strongest for rhythm and decade cycles; Western astrology for specific months and event texture; Vedic astrology for life-period segmentation; Core Pattern describes the person, not event timing.

## Writing rules

Use each system's own evidence only. Never borrow another system's signal to strengthen a section. Unknown birth time removes unavailable systems without substitutes.

A shared planetary event in Western and Vedic data is one event. Keep disagreement visible rather than forcing consensus.

Confirmed checks may use a `hit_id` only when it exists in `hits.json`. A confirmed item displays the user's own English statement; never manufacture a check mark.

Keep internal system keys `八字`, `星盘`, `印占`, and `出厂底色` unchanged. Matrix values and all other display prose are English. Keep matrix cells short enough for the layout.

## Build

Create `fenshu_report.json` privately:

```sh
node <skill-directory>/scripts/en/build_doc.mjs --kind fenshu --profile profile.json --view xuanji_fenshu.json --report fenshu_report.json --out systems.html --pdf systems.pdf
```

For an annual question, add `--year year.json`. If confirmation records exist, add `--hits hits.json`.

Use `translations` for free-form Chinese source text. Correct all reported rule, completeness, and translation issues before delivery.

Conversation links should lead naturally to an annual report or local one-question divination when relevant.

## Field limits

The English checker scales each field's Chinese limit to three times as many characters (spaces not counted) and counts words for minimum depth. Cover lines follow `reference/glossary.md` (exactly three lines, the second 8–24 words, no technical terms). When a build stops, `REPORT_RULES_HINT` names the rule and field, `REPORT_INCOMPLETE_HINT` names fields that did not reach the page, and `TRANSLATION_MISSING_ITEMS` lists strings to translate.
