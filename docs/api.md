# API contract and data flow

Use `scripts/client.mjs` for every request. The client accepts only first-party Xuanji endpoints and rejects custom hosts, credentials, redirects, and unexpected response fields.

Base URL: `https://api.xuanji-astro.com`

## Request

Common profile input:

```json
{
  "date": "1990-01-01",
  "time": "08:30",
  "city": "Example City",
  "gender": "female",
  "time_source": "birth_certificate",
  "time_precision": "minute"
}
```

- `date`: Gregorian `YYYY-MM-DD`.
- `time`: `HH:mm` or null.
- `city`: birth city, used for the chart calculation. In mainland China, province/city/district as usual; outside mainland China write `City, State/Province, Country` (Chinese or English, for example `Toronto, ON, Canada` or `悉尼, 澳大利亚`). Overseas and Hong Kong/Macau/Taiwan births are calculated in the birth-place time zone, including local daylight saving (Hong Kong/Macau/Taiwan does not follow the mainland 1986–1991 DST); mainland China stays on UTC+8 with mainland DST deducted for 1986–1991. A city sitting on a local time-zone boundary returns `LOCATION_ZONE_UNCERTAIN` (use a nearby city); an unrecognized city returns `LOCATION_NOT_FOUND`.
- `gender`: `male` or `female` (the key is `gender`; `sex` is rejected as `INPUT_INVALID`).
- `time_source`: `birth_certificate`, `family_clear`, `family_rough`, or `unknown`.
- `time_precision`: `minute`, `within_15min`, `within_1h`, or `unknown`.
- Optional `calib`: eight A–F/null trait answers plus experiences, following the API calibration response. Experiences come in three kinds: `events` (up to 30 dated major events with `year`, optional `domain` — one of 感情/事业/钱财/学业/健康/家庭/人际 — optional `event` from that domain's list, and `good`), `periods` (up to 6 spans `{from,to,good}`, at most 15 years each, `good` = overall smooth), and `turns` (up to 6 `{year,up}`, `up` = started improving). The API tests each school's favored elements (strength-balancing strong/weak, climate-balancing, structure, suspected follower) against these experiences — the same algorithm as the website calibration page — and settles on the matching school for supportive elements and cycles. The result is in `method.bazi.calib.result`: `status` (confirmed / not confirmed / not applicable), `type` ("Strong/Weak Day Master type" for the strength-balancing school, a favored-elements form such as "Favors Fire and Wood" for the others), `close` (narrow lead, "the closer match"), `keep` (not settled — for now, based on the chart), `school`, `favorable`, `unfavorable`, `cards` (strength-balancing only), `say`, and `flip`. Invalid input returns `CALIB_INVALID`.

Do not convert true solar time or time zones locally; enter the local clock time as it was. Obtain consent before transmission.

Commands:

```sh
node <skill-directory>/scripts/client.mjs profile --input request.json --output profile.json
node <skill-directory>/scripts/client.mjs pair --input pair-request.json --output pair.json
node <skill-directory>/scripts/client.mjs year --input year_request.json --output year.json
node <skill-directory>/scripts/client.mjs xuanji --input xuanji_request.json --output xuanji_year.json
node <skill-directory>/scripts/client.mjs vedic --input vedic_request.json --output vedic.json
node <skill-directory>/scripts/client.mjs ziwei --input ziwei_request.json --output ziwei.json
```

Pair input is `{a,b,relation,met_year?}`, where `a` and `b` are profile request objects. Annual input contains the same birth data plus `year`; optional current-residence fields are documented in `reference/year.md` and require separate user agreement.

## Responses

- Profile schema: `xuanji.handoff/0.1`.
- Pair schema: `xuanji.pair/0.1`.
- Annual schema: `xuanji.year/0.1`.
- Xuanji view schema: `xuanji.view/0.1`.
- Vedic schema: `xuanji.vedic/0.1`.
- Zi Wei schema: `xuanji.ziwei/0.1`.

Use the `method` layer as the authoritative presentation and interpretation data. Important profile areas include:

- `birth`: the submitted birth data echoed back, plus the resolved coordinates in `place`. For overseas and Hong Kong/Macau/Taiwan births, `place.zone` gives the birth-place time-zone name and `birth.tz` the actual offset at that moment; confirm `birth.place.name` with the user before reading.
- `method.bazi`: Day Master, strength votes and basis, calibration, supportive elements, schools, and cycles. `method.bazi.school.by` records how the active school was chosen: "your experiences" (settled by calibration), the legacy check flow, user designation, or a default with `unconfirmed` true.
- `method.persona`: Core Pattern, Reborn Persona, Persona Buffs, and source statements.
- `method.boundary`: birth-time boundary indicators.
- `method.timing.years`, `months`, `months_bazi`, `age_layer`, `shift_years`, and `life_cycles`: timing evidence.
- `method.quotes`: approved classical quotation candidates and sources.

Canonical JSON keys and schema values remain unchanged in the English edition. Translate only user-facing display text, following `reference/glossary.md`.

## Vedic and Zi Wei

A known birth time is required for a complete Vedic or Zi Wei chart. A `time_unknown` result is not a complete chart and must not be rendered as one.

Vedic chart data includes the main and divisional charts, Navagraha, strength tables, house strengths, aspects, major periods, and supporting calculations. Zi Wei data includes twelve palaces, major and minor stars, brightness, transformations, decade cycles, annual cycles, and supporting chart metadata.

## Safe errors

Common fixed codes include `TIME_SOURCE_MISSING`, `NETWORK_UNAVAILABLE`, `RATE_LIMITED`, `SERVER_BUSY`, `INVALID_RESPONSE`, `PRIVATE_FILE_INVALID`, and `OUTPUT_EXISTS`. `API_REJECTED` (a non-200/429/5xx response) with an overseas city and correct date/time usually means the server returned `LOCATION_NOT_FOUND` or `LOCATION_ZONE_UNCERTAIN`: add the state or province and country, or use a larger nearby city.

Do not expose upstream response bodies, internal paths, stacks, credentials, or configuration. Retry a network request at most once when the user is willing to wait. Never ask the user to alter birth data to work around a busy server.
