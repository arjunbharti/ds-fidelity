# Plan: does the self-check still help when the design image comes from another renderer?

Written 24 Dec 2026, before any run. The config, the design images and the analysis code are committed with this plan, so the comparisons and how I will read them are fixed before there is data to look at.

## Why

The one clear win in [Phase 2](phase2-results.md) was the self-check: with a command that renders its page so it can compare it with the design, 46 of 60 runs passed, against 24 of 60 with SDS's rules file alone (+37 points, 95% CI +19 to +51).

Two things in that setup could explain part of the gain without the self-check being useful in a real project:

1. **The design image is the scorer's own render.** The agent gets a screenshot of the human-written page from the same build, browser and settings the scorer uses, and the self-check renders the same way. So the agent can match the design pixel for pixel, and 42 of 60 self-check runs did (7 of 60 with the rules file). A real design comes from Figma, which never renders exactly like the browser.
2. **The self-check setup also adds an instruction.** Its prompt ends "Iterate until it matches the design." The rules-only runs never got that sentence, so some of the gain could come from being told to check, not from the tool.

This test changes the design image and adds a setup with the sentence but no tool. Everything else stays as it was.

## What changes and what doesn't

The study is [study/sds-renderer/config.json](../study/sds-renderer/config.json). Its runs and results go to `work/renderer/` and `results/renderer/`, apart from the first study's.

**Unchanged, and checked by `test/renderer-study.test.ts`:**

- SDS at commit `05525f7`, the six pages, the design notes, the two models and the prompt, word for word.
- The scorer and its reference renders. `study/sds-renderer/pages/` is a byte-for-byte copy of `study/sds/pages/`, so fidelity is still measured against the same Chromium layouts.
- The pass rule as published in v1.1, including the rule for local helper components. It is now fixed for this test.
- The rules and self-check setups, byte for byte. The self-check tool still renders in Chromium at 1280px with web fonts blocked, exactly as before.

**Changed:**

- **The design image.** Each page is rendered again in WebKit (Playwright 1.65.1, WebKit 27.2) with SDS's own web fonts loaded: Inter, Noto Serif and Roboto Mono, the stylesheet SDS's `index.html` links. The scorer's renders and the self-check block those fonts, so they show a fallback font. Same 1280px viewport, full page. `npx ds-fidelity design --config study/sds-renderer/config.json` makes them; made twice on this machine, they came out byte-identical.
- **A third setup, `placebo`:** the rules file, plus the self-check's instruction without its tool: "Compare your component with task/{page}.png and iterate until it matches the design."
- **Claude Code 2.1.356** (Phase 2 used 2.1.332). That doesn't matter for comparisons inside this test. It is one more reason not to compare these runs with Phase 2's directly.

How far the new design images are from the reference renders, as the scorer's own tools measure it (`study/sds-renderer/design/images.json`):

| Page           | Pixels that differ from the reference render | Fidelity of the image's own layout |
| -------------- | -------------------------------------------- | ---------------------------------- |
| FAQs           | 3.34%                                        | 1.00                               |
| ProductDetails | 1.76%                                        | 1.00                               |
| PricingGrid    | 4.64%                                        | 1.00                               |
| WelcomeHero    | 1.11%                                        | 0.93                               |
| PanelSections  | 1.08%                                        | 1.00                               |
| ProductGrid    | 4.14%                                        | 0.91                               |

So the agent can no longer match the design pixel for pixel: the human-written page itself differs from its design image in 1–5% of pixels. But the image shows the same layout. A page that copied it exactly would still score at least 0.91, above the 0.90 threshold, on every page. On WelcomeHero (0.93) and ProductGrid (0.91) the margin is small, so those two pages get harder for every setup.

I had planned to export the images at 2× as well. I dropped that: ProductGrid would be 12,322px tall, past the 8,000px the Claude API accepts for an image unless Claude Code shrinks it first. Once shrunk, it would show no more detail than the 1× image.

## The runs

- 6 pages × 3 setups (rules, self-check, placebo) × 2 models (Sonnet, Opus) × 3 runs = 108 runs.
- They run one repetition of the whole matrix at a time, as in Phase 2, so a stopped batch still covers every cell evenly.
- The models are the same aliases as Phase 2 (`sonnet`, `opus`), which resolved to `claude-sonnet-5-5` and `claude-opus-5-5` then. The write-up will say what they resolved to this time.
- **Cost:** from Phase 2's per-run means, about $36 at API prices, and up to about $45 if self-check runs iterate longer now that they can't reach an exact match. I'll run one repetition at a time (36 runs) and check the spend after each, reading only the cost of each run, not its scores. If the spend passes $55, I'll stop and report the repetitions that finished.
- **No exclusions:** a run whose agent ends in an error is run again, as in Phase 2. A run that never writes its page fails.
- No scores are looked at until all 108 runs are scored.

## The analysis, fixed now

**Primary question:** self-check vs rules, pooled over both models, with 36 runs a side. I'll report Fisher's exact test (two-sided) and the difference in pass rate with a 95% confidence interval (Newcombe's hybrid score method, now in `report`). The reading:

- **Holds:** the self-check is ahead with p < 0.05. Its gain doesn't need the scorer's own render, and the Phase 2 headline stands. Its size gets reported too.
- **Smaller:** p ≥ 0.05, and the interval's upper end is below +37 points, the Phase 2 gain. Part of that gain came from the matched renderer, and I correct the headline.
- **Can't tell:** p ≥ 0.05, but the interval still reaches +37. This test is too small to say, and I'll say so rather than claim either way.
- If the rules file beats the self-check with p < 0.05, the self-check hurts with a design image from another renderer, and I correct the headline.

How often each reading comes out with 36 runs a side, worked out from the binomial distribution:

| If the true pass rates are…      | Holds | Smaller | Can't tell |
| -------------------------------- | ----- | ------- | ---------- |
| Phase 2's (77% vs 40%)           | 84%   | 3%      | 13%        |
| half Phase 2's gain (58% vs 40%) | 25%   | 40%     | 36%        |
| no gain (40% vs 40%)             | 1%    | 92%     | 7%         |

**Secondary results.** These are reported with their p values and not corrected for multiple tests. They support the reading but don't decide it.

- **Self-check vs placebo:** does the tool help beyond being told to check?
- **Placebo vs rules:** does the instruction alone help?
- Each comparison per model, and with pages as the unit (sign tests over page × model cells and over pages, as in v1.1).
- How many runs in each setup match the reference render pixel for pixel. In Phase 2 that was 42 of 60 self-check runs.
- Fidelity again at 1024px with the `widths` command.
- Median cost, turns and time per run, and how many runs are hygiene-clean.

## What this does not test

- **The image is still a render of the human-written code.** It changes the browser and fonts, not the content. An export of the real Figma frames would be the stronger test, but those frames don't match SDS's code exactly, so the scorer would be marking against a different target.
- **It doesn't tell the two renderer changes apart.** If the gain shrinks, this test can't say whether the browser or the fonts did it.
- **The other Phase 2 limits still apply:** one design system, one agent, six pages.

## Reproduce

```sh
npm ci && npx playwright install chromium webkit
npx ds-fidelity fetch --config study/sds-renderer/config.json
npx ds-fidelity design --config study/sds-renderer/config.json   # optional: remakes the committed design images
npx ds-fidelity setup --config study/sds-renderer/config.json
npx ds-fidelity run --config study/sds-renderer/config.json --concurrency 4
npx ds-fidelity score --config study/sds-renderer/config.json --concurrency 4
npx ds-fidelity report --config study/sds-renderer/config.json
```
