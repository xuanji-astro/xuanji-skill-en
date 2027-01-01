# API contract and data flow

Use `scripts/client.mjs` for every request. The client accepts only first-party Xuanji endpoints and rejects custom hosts, credentials, redirects, and unexpected response fields.

Base URL: `https://api.xuanji-astro.com`. Life K-Line endpoints use `https://kline.xuanji-astro.com:9443`.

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
node <skill-directory>/scripts/client.mjs kline --input kline_request.json --output kline.json
```

Pair input is `{a,b,relation,met_year?}`, where `a` and `b` are profile request objects. Annual input contains the same birth data plus `year`; optional current-residence fields are documented in `reference/year.md` and require separate user agreement.

## Responses

- Profile schema: `xuanji.handoff/0.1`.
- Pair schema: `xuanji.pair/0.1`.
- Annual schema: `xuanji.year/0.1`.
- Xuanji view schema: `xuanji.view/0.1`.
- Vedic schema: `xuanji.vedic/0.1`.
- Zi Wei schema: `xuanji.ziwei/0.1`.
- Life K-Line schemas: `xuanji.job/0.1` (async job status) and `xuanji.kline/0.2` (full payload containing `xuanji.kline/0.1` annual data and `fine` multi-timeframe data).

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

## Life K-Line (`xuanji.kline/0.2`)

The server calculates one person at a time, so Life K-Line uses an asynchronous **submit, poll, fetch** flow (`scripts/client.mjs kline` wraps all three steps; `--wait-min` sets the maximum wait in minutes, defaulting to 20 and capped at 30):

1. `POST /v1/kline`: accepts the birth fields (`date`, `time`, `city`, `gender`, `time_source`, optional `time_precision`; only this endpoint accepts `time` to the second as `HH:mm:ss` with `time_precision: "second"` when using a second-level time from Birth-time calibration), plus `tz` (current residence time zone) and optional `now_city` or `now_place: {lat, lon}` (used for the current double-hour, planetary hours, and transit ascendant; defaults to the birthplace if omitted). Do not include `year`.
   - Returns `202`: `{ schema: "xuanji.job/0.1", job: "<32-char hex>", status: "queued"|"running", ahead: <jobs ahead>, eta_sec: <estimated seconds>, retry_after: 5 }`.
   - If birth time is unknown, returns `200` immediately with `{ schema: "xuanji.kline/0.2", status: "time_unknown" }` without queuing.
   - Resubmitting the same request within 30 minutes returns the existing job ID without recalculating. When the queue is full, returns `503` (`BUSY`); retry after two or three minutes.
2. `POST /v1/kline/status`: `{ job }` → `queued` or `running` (with `ahead`, `eta_sec`, `retry_after`), `ready`, or `failed` (with `error.code`). Returns `404` if the job expired (after 30 minutes or a server restart); resubmit the same request.
3. `POST /v1/kline/result`: `{ job }` → full calculated payload (gzip-transferred, over 10 MB uncompressed; the client limit for this endpoint is 32 MB). Can be re-fetched for 30 minutes after completion before deletion.

Query parameters are never placed in URLs; job IDs and birth data go only in the request body.

When `status` is `"ok"`, the payload contains two top-level data blocks:

- `kline` (`xuanji.kline/0.1` annual data): `birth_year`, `basics` (four-system fundamentals), `cycles` (BaZi decade cycles), and `rows` (one row per year with `open`/`high`/`low`/`close`, per-system `scores`, `resonance` when three or more systems move together, and `why` raw factors across the four systems).
- `fine` (multi-timeframe data): `tz`, `today` (day index for today at the current residence), `natal` (natal reference points for the four systems), `jie` (solar-term transition timestamps), `bars` (`M` solar-term month, `W` week, `D` day across a lifetime, `H` 2h double-hour, `Q` 15m, `F` 5m, `N` 1m for the next few days), `sec` (anchors for client-side second-level calculation), and `norm`. Server calculation takes roughly one to two minutes per person.

The interactive HTML page is rendered locally by `scripts/kline_build.mjs` (or the English Life K-Line builder): timestamps are converted to the current residence's local clock time, and `15m`, `5m`, `1m`, and `1s–45s` timeframes stay locked by default until the birth time has been rectified.

`fine.sec` carries lifetime anchors (`win.sec='all'`) in compressed form (`enc: 1`) for client-side second-level bars: daily `Float64` arrays (`gast`, `ayan`, `sr`, `ss`), half-day `Float32` (`moon`), daily `Uint8` (`dr`), and double-hour `Int16 × 100` base scores (`sh` across the four systems, using `-32768` for missing), all base64-encoded, plus `pd` (third-level periods), `ptA`, `E8`, and `HVe`. Because the engine keeps double-hour base scores to two decimal places, client-side `1m`, `5m`, `15m`, and `2h` bars match the engine bar for bar. See `encSec` in `scripts/kline_pack.mjs` for the packing format.

## Safe errors

Common fixed codes include `TIME_SOURCE_MISSING`, `NETWORK_UNAVAILABLE`, `RATE_LIMITED`, `SERVER_BUSY`, `INVALID_RESPONSE`, `PRIVATE_FILE_INVALID`, and `OUTPUT_EXISTS`. `API_REJECTED` (a non-200/429/5xx response) with an overseas city and correct date/time usually means the server returned `LOCATION_NOT_FOUND` or `LOCATION_ZONE_UNCERTAIN`: add the state or province and country, or use a larger nearby city.

Life K-Line also uses `KLINE_STILL_RUNNING` (the calculation did not finish within `--wait-min` minutes; wait a few minutes and rerun the same command to keep waiting on the same job) and `KLINE_JOB_LOST` (the job was lost twice on the server, such as after a restart; rerun later).

Do not expose upstream response bodies, internal paths, stacks, credentials, or configuration. Retry a network request at most once when the user is willing to wait. Never ask the user to alter birth data to work around a busy server.
