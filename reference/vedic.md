# Vedic astrology chart and English data pack

Use this for requests about Vedic astrology, Jyotish, Nakshatra, or current Vedic major periods. Generate the chart and data first; interpretation happens in conversation.

## Obtain data

A known birth time is required because the Ascendant and houses cannot be calculated without it. Use the same consent as a personal profile.

Create `vedic_request.json` privately with only `date`, `time`, `city`, `gender`, and optional `time_source`/`time_precision`. Do not include calibration answers.

```sh
node <skill-directory>/scripts/client.mjs vedic --input vedic_request.json --output vedic.json
```

## Build the English package

If free-form Chinese source text remains after the built-in glossary, create a private `translations.json` following `reference/glossary.md`.

```sh
node <skill-directory>/scripts/en/build_vedic.mjs --vedic vedic.json --out vedic-chart.html --pdf vedic-chart.pdf --pack vedic-data.txt --zip vedic-chart.zip --translations translations.json
```

`--translations` is optional when no additional translations are needed. Add `--style south` for a South Indian square chart; the default is the North Indian diamond chart.

On success, provide the ZIP containing the HTML, PDF when available, and English text data pack. The data pack can be pasted into another AI assistant for further discussion.

- `VEDIC_TIME_UNKNOWN`: explain that a complete chart requires birth time.
- `OUTPUT_EXISTS`: choose new filenames.
- `TRANSLATION_MISSING`: add reviewed translations and rerun.
- `REPORT_INCOMPLETE` or `VEDIC_INVALID`: deliver no partial package.

The report contains chart data rather than a prose interpretation. It omits raw birth date, time, and place but still contains sensitive derived information.

## Conversation reading

Ask what the user most wants to know. Otherwise choose two or three relevant themes rather than unloading the entire chart.

1. Identity: Moon sign, Nakshatra, and Ascendant.
2. Planetary condition: Shadbala, dignity, Vargottama, combustion, and Bhava Bala together rather than one score alone.
3. Current period: major, sub, and third-level periods from `dasha_days`; use the fourth level only for very near-term questions. Respect `dasha_err_days` when birth time is imprecise.
4. Divisional charts: use the appropriate chart for the topic. When `asc_stable` is false, discuss sign placement without house claims.
5. Sade Sati, Manglik, Rahu-Ketu enclosure, and Parivartana are reference frames only. Never frighten the user or sell remedies.
6. When combining with BaZi or Western astrology, do not count the same planetary event as two independent votes.

Translate ancient status language into modern work and life contexts. Do not predict social class, disease, death, or disaster.

## Two people: Vedic compatibility (the 36-point Milan)

Use this when the user asks for "the Indian compatibility score", "the 36-point match", "Milan", or "do our Manglik positions match". Like regular compatibility, this is conversational only — no report file.

1. **Collect the other person's details with consent**: follow step 1 of `reference/compatibility.md`; never repeat their full birth data. **Both people need a birth time.** If either side has none, say plainly that the Vedic match cannot be done and offer the regular compatibility reading instead.
2. **Two charts**: the user's chart follows "Obtain data" above. For the other person, create a separate private `vedic_ta_request.json` (same fields: `date`, `time`, `city`, `gender`) and fetch `vedic_ta.json`:

```sh
node <skill-directory>/scripts/client.mjs vedic --input vedic_ta_request.json --output vedic_ta.json
```

3. **Score locally** (no network):

```sh
node <skill-directory>/scripts/vedic_milan.mjs --a vedic.json --b vedic_ta.json --sex-a <user male|female> --sex-b <partner male|female> --relation <relationship as the user stated it> --out milan.json
```

- `MILAN_SAVED`: present as below.
- `VEDIC_TIME_UNKNOWN`: one side has no birth time; follow step 1.
- `VEDIC_INVALID`: deliver nothing; suggest contacting the founder as in the failure-handling section.
- `OUTPUT_EXISTS`: choose a new filename.

### How to present it

Every statement must trace back to a field in `milan.json`. Pass the relationship exactly as the user said it to `--relation`; `relation.group` selects the reading: `love` (partners, dating, unstated) uses points 1–5 with the 36-point score; `friend`, `family`, `other` (colleagues, clients, anyone else) uses point 6. For every relationship, also cover point 9 (past-life karma) and point 10 (birth animals).

Order: total score → past-life karma → the strongest factors → birth animals → (couples only) Manglik.

1. **Total first**: `total` out of 36, with band from `band`; this is the same number the common Indian chart sites produce. Say what it means in the Indian tradition: below 18 they advise caution, 25 and above is considered good. If `total_effective` is higher than `total`, some deductions below were cancelled — add "counting the cancellations, it comes to `total_effective`". Close with: this is an old Indian marriage-matching convention, a reference, not a verdict.
2. **Pick from the eight factors** (`kootas`): take one or two full-score factors and say where the pair flows easily; take one or two of the lowest, name the friction and where it shows up in daily life, then offer one concrete way to handle it. Use the plain-English `name` of each factor; do not pile on Sanskrit.
   - You may point out the animals (`yoni` fields `a`, `b`), the gana types, the nadi types, and the two Moon-sign rulers (`maitri`).
   - **For the temperament-level factor (Varna), say only whether it scored; never name varna categories** and never rank social classes.
3. **The two deduction factors** (`raw_dosha` on `nadi` and `bhakoot`): say which factor lost points. When `cancellation_reason_codes` is non-empty, add one sentence from `reasons` — "by common convention this is cancelled, because …". Never mention fertility harm or misfortune.
4. **Manglik** (`manglik`): one sentence from `verdict`. If one side's `cancel` has reason codes (Mars in its own sign or exalted), say why it does not count for them; if `mitigation` is present (Jupiter with or aspecting Mars), say only "Jupiter softens it" — not that it is erased. No fear, no "harm to spouse" language, no selling remedies: no gemstones, mantras, or rituals.
5. **Not a male-female pair** (`roles.traditional` is false): say first that this system assigns directions for a male-female couple, so treat the direction-dependent parts as reference.
6. **Not a couple** (`relation.group` is `friend`, `family`, or `other`): report `rel_score.pct` out of 100 with `rel_score.band`, and add "the Indian 36-point system was designed for married couples; for friends (family / everyday dealings) only the useful factors are scored, rescaled to 100." Give the raw 36-point figure only if asked. From the eight factors, discuss only those in `rel_score.keys` scoring at least half, and only the good side: where this factor helps you click, who can lean on whom; if none reaches half, discuss the single highest. Skip Manglik entirely (it is a marriage frame).
7. **Together with regular compatibility**: if BaZi or Western compatibility was already discussed in this conversation, speak firmly only where several systems agree; where only the 36-point score says something, attribute it to the Indian convention.
8. The standing compatibility rules apply: the user is the subject, do not judge the other person, do not speak for them, and pair every risk with a remedy.

9. **Past-life karma** (`karma[]`): present the three or four heaviest entries, `ketu` first. Write with "you" and the other person as subjects; `from` = `a` means your planet, `b` means theirs.
   - `ketu`: someone's planet sits on the other's Ketu (the South Node, what is carried over from before), `orb` is the gap in degrees. The past-life role comes from `role` (the Jaimini significator): `BK` sibling — you were sisters or brothers (say "siblings" when the pair is not same-sex); `MK` mother — the other person once cared for the planet's owner like a mother; `PK` child — the planet's owner once raised the other, like a mentor with an apprentice; `AmK` career — you once worked together, one advising, one deciding; `GK` rival — you were opponents who came to respect each other and now stand on the same side; `DK` partner — for couples, a past-life spouse; for other relationships, a deep past bond; `AK` soul — your souls already knew each other. Write it like "your sibling-significator Mars sits right on their Ketu, only 7 degrees away."
   - `rahu`: on the other's Rahu (the North Node, where this life is heading): the planet's owner is the one pushing the other forward.
   - `flip`: the two nodal axes are swapped — each is the other's origin and destination.
   - `same_ak`: both Atmakaraka (soul significators) are the same planet, so this life works on the same lesson (Sun = standing on your own, living with dignity; Moon = emotion, security, how to care; Mars = courage; Mercury = expression and learning; Jupiter = wisdom and faith; Venus = love and beauty, how to nurture relationships; Saturn = responsibility and patience).
   - `saturn`: someone's Saturn close to the other's Moon, Sun, or Venus — Saturn is the karma planet and governs duration: this bond runs long and feels steady to the other person.
   - `house`: someone's Jupiter, Moon, or Venus falls in the other's 12th house (the past, the unseen), 9th house (fortune, benefactors), or 5th house (past merit); `at` records whether it is counted from the Ascendant or the Moon. Jupiter in the 9th is a benefactor, in the 12th a quiet protector, in the 5th a gift earned before. If both directions appear, say "you are each other's good fortune." When the other person's birth time is imprecise, use only the Moon-counted entries.
   - If `karma` is empty: for couples, friends, and family say "this is a bond first made in this life — no old debts to settle"; for strangers skip this section entirely, or mention only the single heaviest of `ketu`, `rahu`, `flip`.
   - Present only the good side. Never say "debt to repay" or "cursed bond", and never sell remedies.
10. **Birth animals** (`animals`): the Moon's nakshatra maps to one of 14 animals, one per person. **Never assign a gender to the animal.** Give the English name with the nakshatra, like "your birth animal is the Lion (Moon in Jyeshtha), theirs is the Tiger (Chitra)"; always phrase it as "your birth animal is …", never "you are a dog" or anything that reads as name-calling. One sentence of animal character each; how the two animals get along comes from `animals.pair`: `same` — same kind, instant understanding; `big_cats` — two big cats, each with their own territory, both protective of their own; `friendly` — naturally at ease; `different` — different strengths, each broadens the other; `complement` — one fast, one steady, a good fit; `rivals` — the old tables call them natural enemies, so frame it as two strong wills who sharpen each other. Keep it playful; do not score it.
