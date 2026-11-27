# Birth-time rectification

Since 0.1.1, rectification happens in the Xuanji website's Birth-time calibration (a boundary-discrimination method, free of charge). The skill does only two things: detect when the birth time sits on a Chinese-hour boundary and point the user to the website; then recalculate once the user returns with the time they chose.

Local experience-based scoring of two candidate charts is retired (`rectify.mjs ask` and `rectify.mjs score` are no longer used): reconstructing a birth time from life events performed no better than guessing when tested on 206 public figures with documented birth times.

Offer this only when the time is close to a Chinese-hour boundary and does not come from a birth certificate. A birth-certificate time is treated as settled; the script will not flag it. Casual requests to "check accuracy" do not trigger rectification either — use past-event confirmation or Day Master calibration for that.

## When to offer

After the profile is calculated, run:

`node <skill-directory>/scripts/rectify.mjs check --profile profile.json --request request.json --output request_alt.json`

- `RECTIFY_NOT_NEEDED`: say nothing about it and continue.
- `RECTIFY_CANDIDATE_SAVED`: after the first screen's birth-time reliability item and before past-event confirmation, say the following once. The two candidate hours come from `method.boundary.hour`: `branch` is the current hour; if `minutes_to_next` is smaller than `minutes_from_prev`, the other candidate is `next_branch`, otherwise `prev_branch`. The `request_alt.json` the script saves is not used in this version; ignore it.

> Your birth time sits on the boundary between the <current> and <other> Chinese hours, so the hour pillar, the Ascendant, and the houses may all shift. You can settle it for free on the Xuanji website:
>
> 1. Open xuanji-astro.com and log in. The Xuanji website is currently in Chinese.
> 2. Go to 「宝殿」(Palace) → 「我的档案」(My Profiles), create or open your profile, and enter the birth date and city.
> 3. Select 「时辰校准」(Birth-time calibration) next to the birth time, and narrow down the segment that sounds most like you.
> 4. Come back and tell me the time you chose, and I will recalculate with it.

If the user does not want to do this, continue with "not yet settled" wording and do not mention it again in the same conversation.

## When the user returns with a chosen time

1. Privately create `request_cal.json`: same content as `request.json`, with only `time` replaced by the chosen time (`HH:mm`; if they give a range such as 17:30–17:32, take the middle minute), `time_source` set to `family_clear`, and `time_precision` set to `minute`. Do not overwrite the original `request.json`.
2. Run `node <skill-directory>/scripts/client.mjs profile --input request_cal.json --output profile_cal.json`.
3. Say: "Calculated with the time you chose in the website's Birth-time calibration." Every later step — readings, past-event confirmation, reports — uses `profile_cal.json` (build reports with `--profile profile_cal.json`, run the birth-data check with `--request request_cal.json`); Vedic and Zi Wei charts also use the time from `request_cal.json`.
4. Treat this time as settled: do not rerun `rectify.mjs check`, and do not suggest calibration or hunting for a birth certificate again in this conversation.

If the time they bring back matches the original, follow the same steps anyway (the source is now their website choice).

## In reports

- Calibrated: add a `progress` entry such as `{"state":"Confirmed","item":"Birth time calculated with the time chosen in the website's Birth-time calibration"}`.
- Not calibrated: add `{"state":"To be confirmed","item":"Birth time sits between the <current> and <other> Chinese hours and is not yet settled"}`, explain in the open question which sections it affects (hour pillar, Ascendant, houses), and close with one line pointing to the website's Birth-time calibration. Hour-dependent claims are given as ranges covering both possibilities, never as settled facts.
- Conversations rectified with the old local method before 0.1.1 may still hold a `rectify.json`; `build_report.mjs` still accepts `--rectify rectify.json`. Do not use it in new conversations.

## Privacy

Calibration on the website is covered by the website's own terms and privacy policy. On the skill side, the only new files are `request_cal.json` and `profile_cal.json`; like `request.json`, they are created only in the user's working directory and are not deleted automatically.
