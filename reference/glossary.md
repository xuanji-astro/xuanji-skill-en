# English terminology and localization contract

Use this glossary in conversation, reports, data packs, documentation, and translation maps. Consistency matters more than literal word-for-word translation.

## Brand and product terms

| Chinese | Preferred English | Notes |
|---|---|---|
| 执天玄玑 / 玄玑 | Xuanji | Brand name; no translation needed |
| 玥神 | Yora | Character name; never pinyin |
| 司烬 | Belus | Character name; never pinyin |
| 泽布尔 | Zebul | Character name (the black cat); never pinyin |
| 司情 | Siqing | Another form of Belus; keep this spelling so the two stay distinct |
| 出厂底色 | Core Pattern | Never call it MBTI in user-facing prose |
| 重生人格 | Reborn Persona | Keep both returned patterns unranked |
| 人格 Buff | Persona Buff | Include the cognitive-function letters |
| 分术报告 | Multi-system report | Each system speaks separately |
| 一事一卜 | One-question divination | Local chart casting; no report |

## BaZi

| Chinese | Preferred English |
|---|---|
| 八字 | BaZi |
| 四柱 | Four Pillars |
| 天干 | Heavenly Stem |
| 地支 | Earthly Branch |
| 日主 / 日元 | Day Master |
| 身强 / 身弱 | Strong / Weak Day Master |
| 偏强 / 偏弱 | Moderately strong / moderately weak |
| 中和 | Balanced |
| 喜用 | Supportive elements |
| 大运 | Decade cycle |
| 流年 | Annual cycle |
| 流月 | Monthly cycle |
| 比肩 | Peer |
| 劫财 | Rival |
| 食神 | Expression |
| 伤官 | Output |
| 偏财 | Indirect wealth |
| 正财 | Direct wealth |
| 七杀 | Challenge |
| 正官 | Authority |
| 偏印 | Indirect resource |
| 正印 | Direct resource |

Use pinyin for stems and branches: Jia, Yi, Bing, Ding, Wu, Ji, Geng, Xin, Ren, Gui; Zi, Chou, Yin, Mao, Chen, Si, Wu, Wei, Shen, You, Xu, Hai.

When helpful, write `Jia Wood (Yang Wood)` once and then use `Jia Wood`. Do not translate Wu the stem and Wu the branch into identical explanatory phrases; their positions make the distinction clear.

## Western astrology

Use standard English names: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto, Chiron, North Node, South Node, Ascendant, Midheaven, conjunction, sextile, square, trine, opposition, retrograde, direct, house, house cusp, and house ruler.

Use Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, and Pisces.

## Zi Wei Dou Shu

Keep `Zi Wei Dou Shu` as the system name. Translate palaces as Life Palace, Partnership Palace, Wealth Palace, Travel Palace, Career Palace, Wellbeing Palace, Parents Palace, Children Palace, Siblings Palace, Health Palace, Friends Palace, and Property Palace.

Use pinyin for star names, such as Zi Wei, Tian Ji, Tai Yang, Wu Qu, Tian Tong, Lian Zhen, Tian Fu, Tai Yin, Tan Lang, Ju Men, Tian Xiang, Tian Liang, Qi Sha, and Po Jun. In Zi Wei, 太阳 is `Tai Yang` (not the Western Sun), 七杀 is `Qi Sha` (in BaZi the same characters are the Ten God `Challenge`), and 火星 is the star `Huo Xing` (not Mars). The Zi Wei chart, data pack, and focus report print these names, so use the same ones in prose and evidence.

Use Hua Lu, Hua Quan, Hua Ke, and Hua Ji for the four transformations. Explain each in plain English when it first appears.

## Vedic astrology

Use Vedic astrology, Navagraha, Nakshatra, Shadbala, Bhava Bala, Ashtakavarga, Sade Sati, Manglik, Parivartana, Rahu, Ketu, North Indian chart, South Indian chart, and divisional chart. Explain Sanskrit-derived terms briefly for readers who do not know them.

## Translation maps

Use a `translations` object for free-form API text that is not covered by the built-in glossary:

```json
{
  "translations": {
    "Exact Chinese source sentence returned by the API.": "Reviewed English translation."
  }
}
```

Rules:

1. Copy the Chinese key exactly from the source data. Do not include birth information in this map.
2. Translate the complete thought, not isolated words out of context.
3. Use the glossary consistently across all reports in the same conversation.
4. Do not translate JSON field names, schemas, internal object keys, type codes, or canonical enum values.
5. Do not place user-written experiences in the map. Write those directly in English in the appropriate report fields.
6. Never add an inaccurate placeholder merely to pass validation.
7. If `TRANSLATION_MISSING` appears, the builder also prints `TRANSLATION_MISSING_ITEMS` with the exact Chinese strings. Add each one as a key with a reviewed English value (the whole sentence, not word by word) and rerun. Do not disable the check.
8. Inside a report JSON the map is the `translations` field. A separate file passed to the Vedic or Zi Wei builders with `--translations` may be the flat map or the same `{"translations": {...}}` shape; both are accepted.

## Classical quotations

Do not mechanically translate the Chinese cover pool. In the personal report, the first cover line comes from the approved English pool in `scripts/en/localize.mjs` (`EN_COVER_POOL`, by Day Stem). Annual, multi-system, and Zi Wei focus reports write all three cover lines themselves: exactly three lines, the second 8–24 words, and no technical terms on the cover (House, planet names, Ascendant, Decade cycle, Annual cycle, Ten God names, Hua Lu/Quan/Ke/Ji). Attribute classical quotations accurately; never invent an author or source.

## Style

Write idiomatic, warm, direct English. Avoid Chinglish, excessive capitalization, mystical jargon, and deterministic promises. Explain technical terms through the user's actual life. The translation should preserve the structure and nuance of the source, not make the claim stronger.
