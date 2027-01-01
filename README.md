# Xuanji Skill — English Edition

[中文版 / Chinese edition →](https://github.com/xuanji-astro/xuanji-skill)

**Give your AI assistant a structured way to read a chart.**

With this skill, a compatible AI assistant can call the Xuanji API to calculate BaZi and Western astrology, discuss your Core Pattern (an MBTI type derived from your natal chart), Reborn Persona and Persona Buffs, compare two people's relationship dynamics, and generate offline English HTML/PDF reports.

It also supports annual reports, multi-system reports, local one-question divination, Vedic astrology charts — including the Indian-style 36-point compatibility match — and Zi Wei Dou Shu charts with English data packs.

> Provided by Hangzhou Qiangshi Bochuan Culture, Film and Media Co., Ltd. This is a Skill/API client for AI assistants, not a standalone Xuanji foundation model. The calculation API does not come with a formal SLA.

## What the experience is like

Say:

> Use Xuanji to read my personality structure in English.

The assistant will collect your birth date, city, sex, and optional birth time; explain the data transfer; wait for your explicit consent; and calculate the chart. It can then offer a few past-event statements for you to mark as accurate, partly accurate, or not accurate before expanding the reading.

Ask for a report and you can receive:

- A complete offline HTML report that works without network access or tracking.
- A PDF when a supported local browser is available.
- English chart labels, report prose, evidence notes, and follow-up prompts.
- Annual, multi-system, Vedic, and Zi Wei report variants.
- An interactive Life K-Line HTML chart combining BaZi, Zi Wei Dou Shu, Western, and Vedic astrology from decade cycles down to seconds, with bar-by-bar commentary.

The reports omit raw birth date, time, and place by default, but still contain sensitive derived chart data. They are not anonymous.

A birth time caught between two Chinese hours is fine too: the skill tells you where the boundary is and points you to the website's free Birth-time calibration; come back with the time you chose and it recalculates with it.

<p>
<img src="docs/assets/report-checks.png" width="560" alt="Report page 1: your chart tags at a glance">
</p>
<p>
<img src="docs/assets/report-first-screen.png" width="270" alt="Report first screen">
<img src="docs/assets/report-mobile-pdf.png" width="270" alt="Reading the report on a phone, Save as PDF at the top right">
</p>
<p><img src="docs/assets/report-years.png" width="560" alt="The next ten years at a glance: decade cycles, each year's climate, and the first year card"></p>
<p>
<img src="docs/assets/report-year-plan.png" width="270" alt="Annual report: the recommended steps, with a causal map and why each step">
<img src="docs/assets/report-fenshu-matrix.png" width="270" alt="Multi-system report: three aspects, four systems side by side">
</p>
<p>
<img src="docs/assets/report-vedic.png" width="270" alt="Vedic chart report: the North Indian main chart with planet glyphs">
</p>

Want your whole life on one chart? Say “Draw my Life K-Line in English.” BaZi, Western, Vedic, and Zi Wei are combined into candles you can zoom from a decade down to a second. Tap a candle to see what that stretch brings for work, money, and love. You get one web page that opens offline. No predictions. Your days are still yours to live.

Then keep going with **K-Line Diary**: tell your AI how today went, it logs the entry for you, and after a few days it writes a review. If this is all you want, there is a standalone version: [Life K-Line](https://github.com/xuanji-astro/xuanji-kline-en).

<p><img src="docs/assets/kline.webp" width="560" alt="Life K-Line main page, one candle per year"></p>
<p><img src="docs/assets/kline-diary.webp" width="560" alt="K-Line Diary review: how this stretch went"></p>

Charts in these screenshots use fabricated birth data, not real people.

## After the Skill: continue on the website

The skill keeps no account; everything stays on your computer. For long-term use, go to the Xuanji website at https://xuanji-astro.com — enter the same birth information and you get the same chart. The website is currently in Chinese; the steps below give the Chinese button names with English glosses so you can follow along:

- **Birth-time calibration (free)**: if your birth time is uncertain, narrow it down layer by layer until one segment sounds like you. Log in, open 「宝殿」(Palace) → 「我的档案」(My Profiles), create or open your profile, and select 「时辰校准」(Birth-time calibration) next to the birth time. Tell the skill the time you chose and it recalculates with it.
- **Profiles**: one profile works across the whole site, and you can create profiles for family and friends.
- **Daily readings, asking Yora (玥神) and Belus (司烬)**: they answer with your chart and remember what you told them.
- **Fate compatibility**: 「我的关系（缘分合盘）」(Relationships) inside the Palace — who is more invested, how they see you; the free tier already shows a good deal.
- Also on the site: Tarot, the almanac, and the reading room.

No skill installed? You can still use Xuanji: cast a chart on the website, open the share menu at the top right of the chart page, tap 「复制给AI」(Copy for AI), and paste it into any AI assistant:

<p><img src="docs/assets/copy-to-ai.png" width="320" alt="On the chart page's share panel, the last item in the second row is 「复制给AI」(Copy for AI); this website interface is in Chinese"></p>

## Install

Requirements: Node.js 18.19.1 or later. No npm or pip packages, model key, database, or cloud configuration are required. Git is optional for cloning.

1. Obtain the `xuanji-en/` directory as a release archive or repository copy.
2. Place the complete directory in your AI host's skill directory. Do not copy only `SKILL.md`; the scripts, references, templates, and assets are required.
   - For a project-scoped Codex installation, use `.agents/skills/xuanji-en/` inside a new reading folder.
   - For a user-scoped installation, use `~/.agents/skills/xuanji-en/`.
3. Create a new empty folder, open a session there, and say: “Use Xuanji to read my personality structure and create an English HTML report.”

Do not overwrite an existing skill with the same name. The package does not install itself or change host settings.

From the package directory, run:

```sh
npm test
node scripts/client.mjs health
```

## Basic commands

Run package self-checks from the package directory. During a real reading, the AI host uses absolute skill paths and creates files only in the user's working directory.

```sh
node scripts/client.mjs profile --input request.json --output profile.json
node scripts/client.mjs pair --input pair-request.json --output pair.json
node scripts/en/brief.mjs profile.json
node scripts/en/build_report.mjs --profile profile.json --report report.json --out report.html --pdf report.pdf
node scripts/check_report.mjs --request request.json --report report.html
```

For annual, multi-system, Vedic, and Zi Wei commands, see the corresponding files under `reference/`.

## English localization

The English edition shares the original calculation and rendering core. It does not maintain a second calculation engine.

- Stable JSON field names, schemas, internal keys, and canonical codes remain unchanged.
- User-facing prose, labels, reports, and data packs are English.
- `reference/glossary.md` defines the preferred terminology.
- Free-form Chinese statements returned by the API use reviewed entries in a `translations` map.
- Builders stop with `TRANSLATION_MISSING` instead of delivering a mixed-language result, and print `TRANSLATION_MISSING_ITEMS` with the exact Chinese strings to translate.
- Chinese text is translated only as whole strings — reviewed interface phrases, engine vocabulary, fixed sentence shapes, or chart parts such as "Mars in Libra" — never glued together character by character. A typical personal report needs only a dozen or so AI translations of free-form server statements.
- English report validation uses English word counts and layout limits rather than Chinese character counts.

## Privacy and security

Birth information is sent over HTTPS to the Xuanji calculation API only after explicit consent. Your AI host may retain conversations, tool output, and local files under its own policies.

Request, chart, manuscript, translation, and report files are created with owner-only permissions where supported. Existing files are not overwritten. Birth JSON must not be placed in command-line arguments or public repositories.

Network requests use only `scripts/client.mjs` and the documented first-party endpoints. Birth information must never be entered into a browser automation tool or sent to another web service.

Local files are not automatically deleted. Store and share them carefully.

## Reports

The personal report includes eight life areas, with three strongest areas expanded according to chart evidence. Annual reports organize a year by solar-term months. Multi-system reports keep each system's view separate before comparing agreement and disagreement. Vedic and Zi Wei chart packages include an English data pack suitable for pasting into another AI assistant.

One-question divination and pair compatibility are conversational only in this edition; no report file is generated for them.

## License and brand

The package's source-license scope is documented in `docs/license-scope.md`. API service rights are not granted by the source license. The Xuanji name, logo, and official identity require separate brand permission; see `TRADEMARKS.md`.

Terms of Service: https://xuanji-astro.com/terms  
Privacy Policy: https://xuanji-astro.com/privacy

Current base version: 0.1.2, English edition 0.1.2-en.1.

## Release notes

- **0.1.2-en.1**: catches up with Chinese 0.1.2. Adds **Life K-Line** and **K-Line Diary**. Say “Draw my Life K-Line in English” and the four systems are combined into candles scored 0–100 (50 is your own lifetime baseline), from a decade down to a second. Your AI writes the commentary for the thirty-odd candles that matter most, the program checks it line by line, and you get one web page that opens offline. The minute and second timeframes unlock after you calibrate your birth time on the website. K-Line Diary logs today, looks at tomorrow, and reviews a stretch; entries stay on your computer. Life K-Line is calculated on a separate server in the United States, so the skill asks for your consent once more before drawing.
- **0.1.1-en.2**: the two AI guides now go by their English names, **Yora** (玥神) and **Belus** (司烬), in the README, the conversation, and report footers. Nothing else changes.
- **0.1.1-en.1**: catches up with Chinese 0.1.1. **Birth-time rectification moved to the website** — when the birth time sits on a Chinese-hour boundary, the skill points you to the website's free Birth-time calibration and recalculates with the time you choose; local event-based scoring is retired (it performed no better than guessing on 206 public figures with documented birth times). **Overseas births**: write `City, State/Province, Country` and enter the local clock time as-is; the server resolves the birth-place time zone including local daylight saving, and the skill confirms the recognized place with you. **Strength calibration** also accepts rough periods and turning years, and reports unsettled cases as "for now, based on the chart". **New: Vedic compatibility** — the Indian 36-point Milan for two people, with past-life karma and birth animals, scored locally in conversation. Report footers and the conversation now point to the website where useful; trading and speculation answers end with "Your call, your responsibility." **Translation layer rebuilt**: earlier builds could print character-by-character renderings such as "Yue De Gui person"; every interface string now has a reviewed English phrase, Zi Wei star names stay distinct from BaZi terms, and missing translations are listed so the AI can supply them. Request examples now use the API's real field and enum values (`gender`; Chinese `relation` and `theme` values with English meanings).

## Find us

Xuanji website: https://xuanji-astro.com

Introduction: Money and Stars: For Five Thousand Years, We Have Kept Two Ledgers https://x.com/athena7071/status/2128077295915028963

Chinese edition: 《钱与星：五千年来，人一直在算两本账》 https://x.com/athena7071/status/2128076969656885313

For the beta, feedback, or problems, the fastest route is the founder's WeChat — scan and note "GitHub" to join the beta group:

<img src="docs/assets/qr-wechat.png" alt="Xuanji founder's WeChat QR code" width="180">

If scanning from the same screen is awkward, search the WeChat ID **liin1223** instead.

If the skill helps you, you can also buy us a coffee (any amount):

<img src="docs/assets/qr-tip.png" alt="WeChat tipping code" width="180">
