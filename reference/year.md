# Annual English report

Use this when the user asks how a particular year will unfold, from one Beginning of Spring to the next. The report combines BaZi monthly cycles, Western transits, Vedic periods when available, Core Pattern, and the Xuanji view.

## Obtain data

A personal `profile.json` is required first.

If relevant, ask: “Would you like the relocated Western layer calculated for where you currently live?” Add current-residence data only if the user agrees.

Create `year_request.json` privately with the same birth fields plus:

- `year`: integer target year.
- `tz`: the IANA time zone used for date boundaries.
- Optional `now_city` or `now_place: {lat, lon}`. Outside China, write `now_city` as `City, State/Province, Country` (for example `Toronto, ON, Canada`); if the server cannot recognize it, fall back to approximate coordinates in `now_place` (two decimal places).

```sh
node <skill-directory>/scripts/client.mjs year --input year_request.json --output year.json
```

Create `xuanji_request.json` with the same fields plus `"kind":"year"`, then run:

```sh
node <skill-directory>/scripts/client.mjs xuanji --input xuanji_request.json --output xuanji_year.json
```

The view response identifies the key month, additional important months, and months requiring care. Report labels must agree with it. Do not speculate about how it made the selection.

## Source fields

Use `year.json` for the year's span, BaZi GanZhi and decade cycle, illuminated life areas, twelve solar-term months, Western transit windows, optional relocated chart, major sky events, Vedic periods, and persona information.

Unknown birth time removes house-based Western and Vedic sections. Do not reconstruct them.

## Report design

1. Cover: three idiomatic English lines, concise evidence, and a short annual keyword stamp.
2. At a glance: the key month, three main points, five or six recommended steps, a causal diagram, annual climate curve, and three seasonal summaries.
3. Context: one checkable statement about the previous year, current BaZi/Vedic/Western life-cycle context, and years when systems change together.
4. Five areas: career, money, relationships, wellbeing, and family/community. For each, give climate, evidence, what to use, what to avoid, and one grounded expert perspective.
5. Timing: three or four linked storylines, intersections by month, and all twelve months. Expand key and careful months; keep other months concise.
6. Close with the Xuanji view, two real conversation links, three steps for returning to the year, two things not to do, one memorable sentence, and three follow-up questions.

## Writing rules

Every statement must trace to `year.json` or `profile.json`. Copy dates and GanZhi from the data; do not calculate them. Use English month names with exact date ranges.

Translate classical ideas into the user's present reality. For example, recognition may mean promotion for an employee or a body of work and public identity for an independent creator.

Age is secondary to present circumstances when choosing a time window. The same planetary event appearing in Western and Vedic data is one event, not two independent votes.

Health remains routine and timing guidance, not diagnosis. Financial content remains planning and boundaries, not trading instructions.

Use real public figures only for their documented public expertise when adding an expert perspective. Do not invent quotations or endorsements.

## Build

Create English `year_report.json` privately. Keep internal system keys `八字`, `星盘`, `印占`, and `出厂底色` unchanged; write their values in English. `glance.key_month_label` must contain the English month name selected by `xuanji_year.json`.

```sh
node <skill-directory>/scripts/en/build_doc.mjs --kind year --profile profile.json --year year.json --view xuanji_year.json --report year_report.json --out year.html --pdf year.pdf
```

Use a `translations` object in the report for free-form Chinese source text. Correct rule, completeness, or translation errors before delivery.

Conversation links should be natural English equivalents of:

- “Compare my systems separately on …” → multi-system report.
- “Cast a one-question chart about …” → local divination.
- “Xuanji, the event we discussed for … happened” → record the outcome.

## Field limits

The English checker scales each field's Chinese limit to three times as many characters (spaces not counted) and counts words for minimum depth. Cover lines follow `reference/glossary.md` (exactly three lines, the second 8–24 words, no technical terms). When a build stops, `REPORT_RULES_HINT` names the rule and field, `REPORT_INCOMPLETE_HINT` names fields that did not reach the page, and `TRANSLATION_MISSING_ITEMS` lists strings to translate.
