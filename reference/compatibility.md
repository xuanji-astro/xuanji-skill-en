# Two-person compatibility

Use the pair endpoint only after confirming that the user is entitled to provide the other person's birth information and that both birth datasets may be transmitted under the standard consent.

Create `pair-request.json` privately:

```json
{
  "a": {"date":"YYYY-MM-DD","time":"HH:mm","city":"Example","gender":"female","time_source":"birth_certificate","time_precision":"minute"},
  "b": {"date":"YYYY-MM-DD","time":"HH:mm","city":"Example","gender":"male","time_source":"family_clear","time_precision":"minute"},
  "relation": "恋人",
  "met_year": 2024
}
```

`relation` is a canonical enum value and stays in Chinese exactly as listed (the API rejects anything else); ask the user and map their words:

| Value | Meaning |
|---|---|
| `恋人` | partners, spouses |
| `暧昧` | dating, undefined romance |
| `前任` | an ex |
| `家人` | family |
| `朋友` | friends |
| `同事` | colleagues |
| `合伙` | business partners, co-founders |
| `客户` | clients |
| `其他` | anything else, or the user did not say |

Take the relationship only from the user; never infer it from the charts or assume romance. If the user does not say, send `其他` and read it as a general relationship. `met_year` (the year they met) is optional. If the other person's birth time is unknown, still run it and tell the user which parts are missing (the Western-chart and Core Pattern pairing cannot be drawn; only the BaZi and karmic-tie parts remain).

Run:

```sh
node <skill-directory>/scripts/client.mjs pair --input pair-request.json --output pair.json
```

Do not repeat either person's full birth data in the response. Compatibility is conversational only; do not create an HTML report.

For the Indian-style match (the 36-point Milan score, or whether the two Manglik positions match), see "Two people: Vedic compatibility" at the end of `reference/vedic.md`.

Begin with the central relationship pattern, then describe attraction, friction, communication, responsibility, and timing only where supported. Use the returned pair fields and score presentation without turning a score into a relationship verdict.

Do not claim either person's hidden motives, fidelity, future separation, or psychological state. Return to what the user can express, observe, negotiate, and choose.
