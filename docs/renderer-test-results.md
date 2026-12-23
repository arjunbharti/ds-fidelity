# Results: does the self-check still help when the design image comes from another renderer?

Date: 24 Dec 2026. Everything ran locally on one machine. The [plan](https://github.com/arjunbharti/ds-fidelity/blob/39ad3a4/docs/renderer-test-plan.md), with the comparisons and how each result would be read, was committed and pushed (`39ad3a4`) before the first run.

## Verdict

**Can't tell.** With a design image rendered in another browser, the self-check passed 25 of 36 runs, against 17 of 36 with the rules file alone. That is +22 points (95% CI −0.5 to +42, Fisher's exact test p = 0.094).

The plan said in advance how to read that: p is above 0.05, and the interval still reaches +37 points, Phase 2's gain, so this test is too small to say whether the gain holds. The point estimate is smaller than Phase 2's, but the two are not shown to differ.

What the test does show, as secondary results:

- **The tool beat the instruction.** The self-check passed 25 of 36 runs, against 15 of 36 for a setup that got its "iterate until it matches the design" sentence without the tool: +28 points (95% CI +5 to +47, p = 0.032).
- **The instruction alone did nothing.** That setup passed 15 of 36, against 17 of 36 with the rules file (p = 0.81).
- **Sonnet's gain held and Opus's didn't.** Sonnet passed 11/18 with the self-check against 4/18 with the rules file (p = 0.041). Opus passed 14/18 against 13/18 (p = 1.0).

## What ran

- Study: [study/sds-renderer/config.json](../study/sds-renderer/config.json). The setup is in the [plan](renderer-test-plan.md).
- **108 runs:** 6 pages × 3 setups × 2 models × 3 runs, one repetition of the whole matrix at a time.
- **Setups:** rules (as in Phase 2), self-check (as in Phase 2), and placebo (rules plus "Compare your component with task/{page}.png and iterate until it matches the design", no tool).
- **The agent's design image** was each page rendered in WebKit with SDS's web fonts (Inter). The scorer and the self-check tool still render in Chromium with web fonts blocked. The scorer and its reference renders were unchanged.
- **Agent:** Claude Code 2.1.356 headless. `sonnet` and `opus` resolved to `claude-sonnet-5-5` and `claude-opus-5-5` in all 108 runs, the same models as Phase 2.
- **Cost:** $35.12 at API prices: $11.81, $11.87 and $11.45 for the three repetitions. No run ended in an error, so none was run again.
- **Followed the plan:** I checked only the cost between repetitions and looked at no scores until all 108 runs were scored.

## Pass rates

| Setup      | Sonnet pass | Opus pass | Pooled | Hygiene-clean | Pixel-identical to the reference | Median cost, Sonnet / Opus |
| ---------- | ----------- | --------- | ------ | ------------- | -------------------------------- | -------------------------- |
| Rules      | 4/18        | 13/18     | 17/36  | 28/36         | 9/36                             | $0.17 / $0.38              |
| Self-check | 11/18       | 14/18     | 25/36  | 25/36         | 21/36                            | $0.24 / $0.43              |
| Placebo    | 4/18        | 11/18     | 15/36  | 27/36         | 9/36                             | $0.17 / $0.47              |

The pass rule is unchanged from Phase 2: the page builds, the code is hygiene-clean, fidelity is at least 0.90 against the reference render, and axe finds no more violations than on the human-written page.

## Comparisons

Fisher's exact test, two-sided. The last column is the pooled difference in pass rate, in percentage points, with a 95% interval (Newcombe's hybrid score method).

| Comparison                    | Sonnet                   | Opus                     | Pooled                    | Pooled difference |
| ----------------------------- | ------------------------ | ------------------------ | ------------------------- | ----------------- |
| Self-check vs rules (primary) | 11/18 vs 4/18, p = 0.041 | 14/18 vs 13/18, p = 1.0  | 25/36 vs 17/36, p = 0.094 | +22 (−0.5 to +42) |
| Self-check vs placebo         | 11/18 vs 4/18, p = 0.041 | 14/18 vs 11/18, p = 0.47 | 25/36 vs 15/36, p = 0.032 | +28 (+5 to +47)   |
| Placebo vs rules              | 4/18 vs 4/18, p = 1.0    | 11/18 vs 13/18, p = 0.72 | 15/36 vs 17/36, p = 0.81  | −6 (−27 to +17)   |

The secondary comparisons are not corrected for multiple tests.

**At 1024px, a width the agent never saw:** self-check vs rules was the same, 25/36 vs 17/36 (p = 0.094). Self-check vs placebo was 25/36 vs 16/36 (p = 0.056), and placebo vs rules 16/36 vs 17/36 (p = 1.0). Measured again at 1280px, all 108 runs got exactly their stored fidelity.

**Pages as the unit:** in 22 of 36 page × model × setup groups, every run passed or every run failed.

- **Self-check vs rules:** better in 6 page × model cells, worse in 1 and tied in 5 (sign test p = 0.13). Counted by page, models pooled, it was better on 5 pages and worse on 1 (p = 0.22).
- **Self-check vs placebo:** the same counts.
- **Placebo vs rules:** 1 cell better, 3 worse and 8 tied (p = 0.63).

| Page           | Rules | Self-check | Placebo |
| -------------- | ----- | ---------- | ------- |
| FAQs           | 0/6   | 1/6        | 0/6     |
| ProductDetails | 3/6   | 6/6        | 3/6     |
| PricingGrid    | 3/6   | 6/6        | 1/6     |
| WelcomeHero    | 5/6   | 3/6        | 5/6     |
| PanelSections  | 2/6   | 4/6        | 2/6     |
| ProductGrid    | 4/6   | 5/6        | 4/6     |

## What else the runs show

These were not planned comparisons. I noticed them after reading the results, so they suggest things to test, not findings.

- **The exact matches in Phase 2 were not just copying the scorer's pixels.** This time the agent never saw the scorer's render. Even so, 21 of 36 self-check runs matched the human-written page pixel for pixel, against 9 of 36 with the rules file. With the self-check, agents still land on the same layout as the human-written code.
- **On WelcomeHero, the self-check chased a browser difference.** That is the one page where it lost.
  - In the design image, WebKit with Inter draws the email box 268px wide. Chromium, which the self-check and the scorer use, draws the same code 198px wide.
  - All three Sonnet self-check runs saw the gap in their preview and set `width: 268px` in a CSS file. That failed the hygiene check, which counts hard-coded values, and pushed the "Get updates" button 35px right. Fidelity dropped to 0.87.
  - All three Opus self-check runs passed.
  - This is the risk with any design from another renderer: the agent can't tell a real difference from a rendering one.
- **Opus with the rules file did better than in Phase 2:** 13 of 18 passes, against 15 of 30. Phase 2 used a different design image and Claude Code version, so this is not a fair comparison. But it is most of why the pooled gain shrank: Sonnet's gain was about the same as in Phase 2 (+39 points here, +40 there).
- **Opus followed the placebo's instruction; Sonnet didn't seem to.** Placebo runs took a median of 16 turns for Opus, against 11 with the rules file, with no gain. Sonnet's took 9 turns either way.

## What this means for Phase 2's headline

Phase 2 found the self-check was the one clear win on these six pages: 46 of 60 against 24 of 60 with the rules file. This test changed the one thing that could have built that in, the design image coming from the scorer's own renderer.

- **The gain didn't vanish, but this test couldn't confirm it:** +22 points, with an interval from −0.5 to +42.
- **What it did show:**
  - the tool helped beyond being told to check;
  - being told to check did nothing on its own;
  - Sonnet's gain held.
- **What it did not settle:** whether the self-check helps Opus once the rules file is in place.

The README and the Phase 2 write-up now say this next to the finding.

## Reproduce

The code each agent wrote is in [study/sds-renderer/runs/](../study/sds-renderer/runs), one folder per run, so the runs can be scored again without running the agents:

```sh
npm ci && npx playwright install chromium
npx ds-fidelity fetch --config study/sds-renderer/config.json
mkdir -p results/renderer && cp -R study/sds-renderer/runs results/renderer/code
npx ds-fidelity setup --restore --config study/sds-renderer/config.json
npx ds-fidelity score --config study/sds-renderer/config.json --concurrency 4
npx ds-fidelity widths --config study/sds-renderer/config.json --widths 1024 --concurrency 4
npx ds-fidelity report --config study/sds-renderer/config.json
```

`setup --restore` reads the agents' files from `results/renderer/code/`. After runs of your own, `collect` saves them there and in `study/sds-renderer/runs/`. The event logs and renders for this test are not published yet.
