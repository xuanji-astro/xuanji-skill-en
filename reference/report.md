# Personal English HTML report

The report is a single offline HTML file. The template draws chart data, cycles, diagrams, and source panels directly from `profile.json`; you write the English interpretation in `report.json`. Never hand-write HTML or invent chart statements.

## Structure

1. Cover: three English lines, key evidence, and agreement among BaZi, Western astrology, and Persona.
2. Confirmation progress and past events checked by the user.
3. Cross-system themes.
4. Inner architecture: outer, middle, and inner layers, plus BaZi and Core Pattern.
5. Three to five gifts.
6. Exactly three strongest life chapters selected from career, wealth, study, love, family, social, health, and growth.
7. Brief conclusions and complete collapsible sections for the remaining chapters.
8. Timing: this year, monthly windows for roughly three years, ten continuous calendar years, decade cycles, complete life rhythm, and a closing life lesson.
9. Evidence appendix: all ten planets and three to six major aspects.
10. Closing and natural follow-up questions.

## Writing style

Write warm, idiomatic English as if speaking to the person. Begin with strengths. Explain difficulties without humiliation and always offer a usable direction. Every technical statement needs a plain-English consequence.

Be specific to the chart. Avoid generic affirmations, repeated formulaic paragraphs, and interchangeable “golden quotes.” Use evidence from all three systems. The report is about the whole chart, not only topics that happened to dominate the conversation.

Do not include raw birth date, time, or place. Do not include unsupported percentages, accuracy claims, internal prompts, API commentary, or instructions visible only to the AI.

Health content is limited to structural tendencies and routines. Money content discusses rhythm and boundaries, not trading instructions. Legal and official matters are framed as careful contracts, process, and documentation, never as predictions of lawsuits or punishment.

## English cover

`cover.seen` contains exactly three lines separated by newlines:

1. Choose the first line from the Day Stem's approved English pool in `scripts/en/localize.mjs` (`EN_COVER_POOL`).
2. Write an 8–24-word second line about the clearest Western-chart gift, without technical terms.
3. Write a 3–24-word third line expressing the Core Pattern in this person's life. If translating `method.persona.base.cover_line` or `line`, add the exact source and reviewed translation to `translations` and use that translation consistently.

`cover.support` must be exactly `['Western astrology', 'BaZi', 'Persona']`. `cover.evidence` may contain technical evidence from all three systems.

## English length rules

English validation counts words for minimum depth and characters for layout safety. It does not reuse Chinese character thresholds.

As a working guide:

- Main chapter sections: at least 120 words each.
- Inner layers and BaZi architecture: at least 111 words each.
- Core Pattern architecture: at least 99 words.
- Gift items: at least 84 words each.
- Annual introduction and major timing discussions: at least 90–117 words where required.
- Shorter cards follow the scaled minimums in the English checker.
- Full report: at least 9,000 English words with birth time, or 6,000 without it.

The upper limits prevent overcrowding; they are not writing targets. Complete hidden chapters to the same depth as expanded chapters.

## Chapters and evidence

Use exactly three keys in `focus`. Focused chapters need three sections; other chapters need a brief conclusion and two to four complete sections.

Use English evidence references in these forms:

- `Western astrology·Venus`
- `Western astrology·Sun square Pluto`
- `BaZi·Day Branch`
- `Persona·Te`

The English template maps these references to the evidence appendix. Keep the `·` separator.

`audit.planets` retains the canonical internal planet keys `太阳`, `月亮`, `水星`, `金星`, `火星`, `木星`, `土星`, `天王`, `海王`, `冥王`; write all values in English. These keys are technical identifiers, not displayed Chinese prose.

`crosscheck[].systems` uses the English system names. Only list genuine agreement. Put disagreement in `basis.differences`.

## Confirmed and denied events

`hits` contains only events the user marked accurate or partly accurate. Use feedback values `Accurate` or `Partly accurate`.

`misses` is required. Each entry is `{ "year": 2022, "area": "Relationships" }`; use `[]` when nothing was denied. A denied year must not return in the report body as an event. Another independently confirmed event in the same year may still be used.

`persona_feedback` is optional. Record only direct feedback about an exact server statement. Keep `statement` equal to the canonical Chinese server string for identity checking, add its English display translation to `translations`, and use feedback `Not like me` or `Partly like me`. Targets are `base`, `rebirth0`, and `rebirth1`.

## Timing

Use dates, ages, GanZhi, and windows from `method.timing`; never calculate them yourself. Ages are completed years. At age 22 or below, write career-recognition themes as education, examinations, teachers, or school recognition. Do not write money or romantic events for years under 18.

`years.calendar` and `years.decade` together contain ten consecutive years beginning with the current or next build year. Use English month names and clear date ranges. Translate the returned decade label into natural English rather than copying Chinese text.

Use the returned `turn` explanation without replacing it with another school's terminology. Do not turn future timing into an asserted past event. Only confirmed experiences may be written as past facts.

## Schema

```json
{
  "schema": "xuanji.report/0.5",
  "name": null,
  "translations": {},
  "cover": { "seen": "", "evidence": "", "support": ["Western astrology", "BaZi", "Persona"] },
  "progress": [ { "state": "Confirmed", "item": "" } ],
  "hits": [ { "statement": "", "feedback": "Accurate", "basis": "" } ],
  "misses": [],
  "persona_feedback": [],
  "crosscheck": [ { "theme": "", "systems": ["BaZi", "Western astrology"], "note": "" } ],
  "skeleton": {
    "question": "",
    "layers": {
      "outer": { "title": "", "body": "" },
      "middle": { "title": "", "body": "" },
      "inner": { "title": "", "body": "" }
    },
    "bazi": "", "persona": "", "oneline": "", "refs": []
  },
  "gifts": { "intro": "", "items": [ { "title": "", "body": "", "refs": [] } ], "oneline": "" },
  "focus": ["career", "love", "growth"],
  "chapters": {
    "career": { "question": "", "sections": [ { "title": "", "body": "" } ], "gold": "", "warm": "", "refs": [] },
    "wealth": { "brief": "", "sections": [], "refs": [] },
    "study": { "brief": "", "sections": [], "refs": [] },
    "love": {}, "family": {}, "social": {}, "health": {}, "growth": {}
  },
  "years": {
    "theme": "", "intro": "",
    "forces": [ { "title": "", "body": "" } ],
    "windows": [ { "when": "", "area": "", "title": "", "body": "" } ],
    "calendar": [ { "span": "2026", "phase": "", "title": "", "body": "", "areas": [ { "area": "Career", "text": "" } ], "first_half": "", "second_half": "", "do": "", "avoid": "", "basis": "", "mirror": false } ],
    "decade": [ { "span": "2029", "phase": "", "title": "", "body": "", "basis": "" } ],
    "life": [ { "span": "", "title": "", "body": "" } ],
    "lesson": { "question": "", "body": "", "quote": "" }
  },
  "closing": "",
  "audit": {
    "planets": { "太阳": { "role": "", "p1": "", "p2": "", "p3": "" } },
    "aspects": [ { "aspect": "", "body": "" } ]
  },
  "strength_check": null,
  "open_question": "",
  "next_questions": [],
  "basis": { "confidence": [ { "level": "High", "item": "", "why": "" } ], "counter": [], "differences": [], "notes": "" }
}
```

Use progress states `Confirmed`, `To be confirmed`, and `Watch and review`. Confidence levels are `High`, `Medium`, and `Uncertain`.

The growth chapter discusses a life lesson, not school performance. At least one focused growth section title must contain `lesson`; otherwise the growth brief must contain it.

Write four to eight natural `next_questions`. The first three are the most relevant to this chart. Do not ask about birth time, hour pillars, cusps, algorithms, or evidence fields.

Events used for birth-time rectification appear only as year and broad area, never as school, company, job title, partner, investment, or other identifying detail.

## Checker limits

The English checker enforces these; `REPORT_RULES_HINT` names the rule and field when one fails.

- Lengths: each field may use up to four times its Chinese character limit (spaces not counted); minimum depth is counted in words (see "English length rules" above). Tight ones include `crosscheck[].theme` (32 characters), section titles (128), and each `next_questions` item.
- Counts: progress 3–6, crosscheck 2–5, gifts 3–5, focus chapters 2–3 with 1–4 sections each (three is the norm), `years.forces` 1–4, `years.windows` 4–8, `years.calendar` 3–4 (areas 2–4 each), `years.decade` 6–7, `years.life` 6–12, `audit.aspects` 3–6, `next_questions` 4–8.
- Across the focus chapters, `question` appears in 1–2 of them, `gold` in 1–3, `warm` in 0–2; the schema lists all three only as field examples.
- `audit.planets.<planet>`: `p1` is printed under "What it governs in your life", `p2` under "Its condition" (sign, house, dignity, aspects), `p3` under "Now and ahead".
- `years.forces` is shown under "This Year's Sky"; `crosscheck[].note` informs the evidence but is not printed.

## Build and verify

Run the English brief once:

```sh
node <skill-directory>/scripts/en/brief.mjs profile.json
```

Create `report.json` privately, then build:

```sh
node <skill-directory>/scripts/en/build_report.mjs --profile profile.json --report report.json --out report.html --pdf report.pdf
```

If necessary, write twelve private parts:

- `01-overview.json`
- `02-skeleton-gifts.json`
- `03-chapter-career.json`
- `04-chapter-wealth.json`
- `05-chapter-study.json`
- `06-chapter-love.json`
- `07-chapter-family.json`
- `08-chapter-social.json`
- `09-chapter-health.json`
- `10-chapter-growth.json`
- `11-years.json`
- `12-audit-closing.json`

Combine them with:

```sh
node <skill-directory>/scripts/en/report_parts.mjs --profile profile.json --dir report-parts --out report.json
```

After a successful build, check for raw birth data:

```sh
node <skill-directory>/scripts/check_report.mjs --request request.json --report report.html
```

Do not deliver partial output. Correct all rule, completeness, and translation failures before delivery.
