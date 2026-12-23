# Phase 2: what actually helps coding agents build a design correctly on a design system?

Date: 27 Nov 2026. Everything ran locally on one machine.

Updated 11 Dec 2026 (v1.1): three statements corrected, and two analyses added (pages as the unit, and other viewport widths). See [Corrections](#corrections-v11-11-dec-2026).

Updated 24 Dec 2026 (v1.2): a follow-up gave the agent a design image rendered in another browser. The self-check's gain was smaller, +22 points (p = 0.09), and that test couldn't say whether it holds. See the [renderer test](renderer-test-results.md).

## Headline

Across 240 runs on Figma's open-source Simple Design System (6 pages × 4 setups × 2 models × 5 runs), the one thing that clearly helped was giving the agent a way to **screenshot its own page and compare it with the design**. What it fixed was gross layout, and the gain held at widths the agent never saw. It is shown on these six pages; whether it holds on others needs more pages (see [Pages as the unit](#pages-as-the-unit)). A follow-up with the design rendered in another browser found a smaller gain that it couldn't confirm (see the [renderer test](renderer-test-results.md)).

| Setup                             | Sonnet pass | Opus pass | Pooled    |
| --------------------------------- | ----------- | --------- | --------- |
| bare (no rules file)              | 7/30        | 11/30     | 18/60     |
| rules (SDS's own `AGENTS.md`)     | 9/30        | 15/30     | 24/60     |
| rules + **self-check screenshot** | **21/30**   | **25/30** | **46/60** |
| rules + Storybook MCP             | 6/30        | 14/30     | 20/60     |

Statistical significance (Fisher's exact test, two-sided):

| Comparison             | Sonnet    | Opus      | Pooled     |
| ---------------------- | --------- | --------- | ---------- |
| Self-check vs rules    | p = 0.004 | p = 0.013 | p = 0.0001 |
| Rules vs bare          | 0.77      | 0.43      |            |
| Storybook MCP vs rules | 0.55      | 1.0       |            |

**What "pass" means.** The four parts and the 0.90 threshold were set before the matrix finished. Which local helper components count as clean code was changed afterwards (see [Caveats](#caveats)). A run passes only if all four of these hold:

- **Builds:** `vite build` passes, there are no new type errors, and no runtime errors.
- **Hygiene-clean:** the run has
  - no inline `style`
  - no hardcoded colours or sizes
  - no new CSS files
  - no raw elements where SDS has a component
  - no new components that render raw HTML
  - no library edits
- **Fidelity ≥ 0.90:** fidelity is the mean of five checks against the human reference:
  - visible text present
  - text aligned horizontally
  - text aligned vertically
  - typography
  - look-defining variant classes such as `tag-variant-*` and `section-variant-*`
- **Accessibility:** no more axe violations than the human reference.

## Findings

1. **The self-check helped on both models and on four of the six pages.**
   - **Results:** median fidelity went from 0.85 to 0.98 on Sonnet and from 0.93 to 0.995 on Opus, and the median pixel diff fell to 0%.
   - **Usage:** every self-check run used the tool at least once; the median was 2 renders.
   - **Cost:** 30–40% more ($0.23 vs $0.17 for Sonnet, $0.47 vs $0.36 for Opus at API prices) and about twice the time (61–64 s vs 28–43 s).
   - **Where the gain comes from:** horizontal layout. Leave the horizontal-alignment check out of fidelity and self-check vs rules becomes 44 vs 35 passes (p = 0.12); leave out any other check and it stays significant. In at least 22 of the 30 rules runs that missed the 0.90 bar, some text sat 100px or more out of place horizontally. Only 1 self-check run missed the bar.
   - **Code quality:** hygiene-clean runs fell from 55/60 with rules to 47/60 with the self-check (Sonnet 29 → 22, Opus 26 → 25). 13 of the 14 self-check runs that failed failed on hygiene, not on looks.
   - **Other widths and other pages:** the gain held at 1024px, a width the agent never saw ([Other viewport widths](#other-viewport-widths)). Page by page it beat rules on 4 of 6 pages, tied on 1 and lost on 1 ([Pages as the unit](#pages-as-the-unit)).
   - **Comparison with Braintrust:** Braintrust found "self-checks do not help" in its Paper vs Figma MCP comparison. This setup differs (screenshot plus notes as input, a headless render tool, a different scorer), so the two results don't contradict each other directly. They do disagree.
2. **A rules file cleans the code but doesn't make the design match.**
   - SDS's own `AGENTS.md` took Sonnet's hygiene from 15/30 to 29/30 (p = 0.00006).
   - Pass rates barely moved: 7 → 9 for Sonnet and 11 → 15 for Opus, neither significant. The failures moved from hygiene to layout.
   - On PricingGrid, Sonnet with rules squeezed the cards to the left in most runs (1/5 pass vs 4/5 without rules).
3. **Storybook MCP showed no gain on SDS.**
   - Agents called it (median 4–5 successful MCP calls per run), but pass rates were no better than rules alone: 20/60 vs 24/60. With 60 runs a side only a large difference would show, so read this as no large effect, not as no effect.
   - Caveats: Storybook had to be upgraded from 8.6 to 10.6 in a separate copy to run the addon. Its one visual tool, `stories-preview`, returns links to existing stories, which a headless agent cannot open (8 calls in 60 runs), so this setup never saw its own page.
4. **Agents trade design-system compliance for fidelity.**
   - The FAQs page needs the accordion in a centred column. 28 of 40 runs matched that layout, but 26 of them did it with custom CSS or inline styles, such as `max-width: 800px` or `calc(var(--sds-size-space-4000) * 5)`, instead of SDS's layout props.
   - Only 2 of 40 did it the design system's way (`FlexItem size="major"` in `Flex type="third"`).
   - No setup solved this. With the self-check, every run matched the layout and every run hacked it.
5. **Opus beats Sonnet on every setup:** pooled pass 65/120 vs 43/120. It is also about twice the price per run.
6. **Sonnet's wrong tag variant fails accessibility.** On ProductDetails, Sonnet repeatedly picked the solid green tag instead of the light one shown in the design. That variant fails WCAG contrast, giving 5–6 axe failures per Sonnet setup. Opus made it 0 times.

## Per-page detail

Each cell is passes / 5 · median fidelity.

| Page           | Sonnet bare | Sonnet rules | Sonnet self-check | Sonnet SB-MCP | Opus bare | Opus rules | Opus self-check | Opus SB-MCP |
| -------------- | ----------- | ------------ | ----------------- | ------------- | --------- | ---------- | --------------- | ----------- |
| FAQs           | 0 · 0.94    | 0 · 0.86     | 0 · 1.00          | 0 · 0.80      | 0 · 1.00  | 1 · 1.00   | 0 · 1.00        | 1 · 1.00    |
| ProductDetails | 1 · 0.85    | 0 · 0.62     | 5 · 0.98          | 0 · 0.64      | 2 · 0.96  | 5 · 0.96   | 5 · 0.99        | 4 · 0.96    |
| PricingGrid    | 4 · 0.97    | 1 · 0.83     | 5 · 0.99          | 1 · 0.83      | 2 · 0.84  | 1 · 0.86   | 5 · 1.00        | 1 · 0.84    |
| WelcomeHero    | 1 · 0.87    | 5 · 0.93     | 5 · 0.93          | 5 · 0.93      | 5 · 0.93  | 5 · 0.93   | 5 · 0.93        | 5 · 0.93    |
| PanelSections  | 0 · 0.74    | 0 · 0.71     | 2 · 0.91          | 0 · 0.73      | 2 · 0.99  | 1 · 0.75   | 5 · 1.00        | 0 · 0.73    |
| ProductGrid    | 1 · 1.00    | 3 · 1.00     | 4 · 1.00          | 0 · 0.83      | 0 · 0.86  | 2 · 0.86   | 5 · 0.98        | 3 · 0.95    |

The full tables are in `results/summary.md`, and per-run data is in `results/*.score.json` (both in the v1.0 release archive).

## Pages as the unit

Runs of the same page tend to agree: in 28 of 48 page × model × setup groups, every run passed or every run failed. Fisher's test treats every run as independent, so its p-values describe these six pages. Counting pages instead asks how consistently an effect held from page to page (two-sided sign test, ties left out). With six pages the smallest possible p is 0.031, so this is a check on consistency, not a test that could confirm the effect.

| Comparison             | Page × model cells better / worse / tied | p     | Pages better / worse / tied (models pooled) | p    |
| ---------------------- | ---------------------------------------- | ----- | ------------------------------------------- | ---- |
| Self-check vs rules    | 7 / 1 / 4                                | 0.070 | 4 / 1 / 1                                   | 0.38 |
| Rules vs bare          | 5 / 4 / 3                                | 1.0   | 4 / 2 / 0                                   | 0.69 |
| Storybook MCP vs rules | 1 / 3 / 8                                | 0.63  | 0 / 3 / 3                                   | 0.25 |

Passes per page, models pooled (out of 10):

| Page           | bare | rules | self-check | SB-MCP |
| -------------- | ---- | ----- | ---------- | ------ |
| FAQs           | 0    | 1     | 0          | 1      |
| ProductDetails | 3    | 5     | 10         | 4      |
| PricingGrid    | 6    | 2     | 10         | 2      |
| WelcomeHero    | 6    | 10    | 10         | 10     |
| PanelSections  | 2    | 1     | 7          | 0      |
| ProductGrid    | 1    | 5     | 9          | 3      |

- The self-check beat rules on the four pages where layout varied: 36 of 40 passes against 13 of 40.
- It lost FAQs by one run (0 vs 1 of 10). Almost nothing passes FAQs, because the centred column needs SDS's layout props (finding 4).
- It tied on WelcomeHero, which every run with the rules file passed.
- So the pooled result rests on four pages. More pages would show whether it holds beyond them.

`ds-fidelity report` prints these tables from the score files.

## Other viewport widths

The agent saw the design and its own page at 1280px only. The `widths` command builds every page again and measures it at 1024px and 1440px, against the human-written page measured at the same width. Builds, hygiene and axe stay as scored at 1280px. As a check, it measures at 1280px too: all 240 runs got exactly their stored fidelity back.

| Width  | Self-check vs rules, Sonnet | Opus                      | Pooled                     |
| ------ | --------------------------- | ------------------------- | -------------------------- |
| 1280px | 21/30 vs 9/30, p = 0.004    | 25/30 vs 15/30, p = 0.013 | 46/60 vs 24/60, p = 0.0001 |
| 1024px | 20/30 vs 10/30, p = 0.019   | 25/30 vs 15/30, p = 0.013 | 45/60 vs 25/60, p = 0.0004 |
| 1440px | 21/30 vs 9/30, p = 0.004    | 25/30 vs 15/30, p = 0.013 | 46/60 vs 24/60, p = 0.0001 |

- **1024px is the real test.** Fidelity changed in 42 of 240 runs there (14 of them self-check), and the gain held.
- **1440px tests little.** The pages hardly change above 1280px: fidelity moved in only 8 runs.
- **The other comparisons stay null** at both widths (rules vs bare, Storybook MCP vs rules; see `results/summary.md`).
- So the self-check is not just fitting the page to the one width it saw. Whether it is fitting to the scorer's renderer is still open (see [Caveats](#caveats)).

## Setup

**Design system and input**

- SDS (MIT) at commit `05525f7`. Six of its hand-written example pages serve as human references; `Demo.tsx` is empty and was skipped.
- Each page's file is deleted from the agent's workspace.
- The agent gets a 1280px screenshot of the reference plus short design notes standing in for Figma annotations. There is no Figma MCP.

**Agent and isolation**

- Claude Code 2.1.332 headless (`claude -p`), Sonnet and Opus, one isolated workspace per run (APFS clones).
- User settings, plugins and MCP servers off, except the Storybook MCP in its own setup.
- Edits only inside the workspace. Claude Code's allow-list limited Bash to `npx tsc` and `ls`, plus `npm run preview:design` in the self-check setup. Claude Code still lets read-only commands through without asking, so agents also read files with grep, cat, head and `sed -n` (about 1,500 calls in the 222 runs with event logs), and it refused 128 other commands. Only three calls ran another program, all in self-check runs (cropping screenshots with `sips`, and one Python call). No run in another setup rendered its page.

**Setups**

- **bare:** all `AGENTS.md` removed.
- **rules:** SDS's 10 `AGENTS.md` files imported through `CLAUDE.md`.
- **self-check:** rules, plus `npm run preview:design`, which renders the agent's component headlessly and writes `task/preview.png`. The tool returns no scores.
- **sbmcp:** rules, plus Storybook 10.6 `@storybook/addon-mcp` (docs-list, docs-show and other tools) served from an upgraded copy of SDS.

**Scorer**

- `src/score/` and `src/render/`.
- Text geometry and typography come from visible text only; hidden and clipped text is excluded.
- Variants are compared as look-defining class multisets.
- Pixel diff, axe and tsc are reported alongside.

**Cost and data**

- $72.02 at API prices for all 240 runs (paid through the Claude subscription).
- The 18 Sonnet bare/rules runs from Phase 1 (3 pages × runs 1–3) were reused; the prompt was identical.

## Caveats

- **One design system, one agent.** It's SDS only (a small, well-documented system) and Claude Code only, with no Cursor or Codex. Results may not transfer to bigger or messier design systems.
- **Self-check advantage partly built in.** The design the agent gets is the scorer's own render of the human-written page (1280px, external images and fonts blocked), and the self-check renders the same way. So 42 of 60 self-check runs matched the design pixel for pixel, against 7 of 60 with rules. The gain held at 1024px, so it is not just fitting the one width it saw. A [follow-up](renderer-test-results.md) tested both of the things that could have built this in. With a design image rendered in WebKit with SDS's web fonts, the self-check passed 25 of 36 runs against 17 of 36 with rules: +22 points (95% CI −0.5 to +42, p = 0.09), too few runs to say whether the gain holds. Sonnet's held (p = 0.04) and Opus's didn't. A setup that got the "Iterate until it matches the design" sentence without the tool did no better than rules (p = 0.81), and the self-check beat it (p = 0.03). So the gain in a real project may be smaller than here.
- **These rules are my own calls.**
  - Hygiene: an inline style built only from tokens still fails, and a local helper that only composes SDS components passes.
  - Pass threshold: fixed at 0.90 before the results came in.
  - Sensitivity: changing the helper rule after Phase 2 changed hygiene in 17 runs. It added 5 self-check passes, 2 bare passes and none for rules or Storybook MCP; no cell moved by more than +4 (Opus self-check went from 21 to 25). Under the stricter rule:
    - Sonnet's self-check gain still holds: 20/30 vs 9/30, p = 0.009.
    - The pooled gain still holds: 41/60 vs 24/60, p = 0.003.
    - Opus alone does not: 21/30 vs 15/30, p = 0.19.
    - So the Opus-only result depends on this scoring choice.
- **Fidelity checks look, not behaviour.** It ignores interactions (toggles, sorting) and mobile layouts.
- **Small sample, six pages.** There are 5 runs per page × setup × model, and runs of one page mostly agree, so the pooled tests describe these six pages rather than pages in general. See [Pages as the unit](#pages-as-the-unit).

## Reproduce

```sh
npm ci && npx playwright install chromium
npx ds-fidelity fetch --storybook          # SDS at 05525f7, a pristine copy, and the Storybook 10 copy
npx ds-fidelity setup                      # one workspace per page × setup × model × run
(cd work/sds-storybook10 && npm run storybook) &   # the MCP server the sbmcp setup uses, on :6006
npx ds-fidelity run --concurrency 6
npx ds-fidelity score --concurrency 4
npx ds-fidelity widths --concurrency 4   # fidelity again at 1024px and 1440px
npx ds-fidelity report
```

## Corrections (v1.1, 11 Dec 2026)

v1.0 got three things wrong. None of them changes a pass count or a p-value in the tables above.

1. **"The definition was fixed before the matrix finished."** The four parts of the pass rule and the 0.90 threshold were. Which local helper components count as clean code was relaxed after the results were in. The caveats already gave the change and its effect, but the definition said otherwise. The change added 5 self-check passes and none for rules; under the original rule the pooled self-check gain still holds (41/60 vs 24/60, p = 0.003).
2. **"The only Bash allowed is `npx tsc` and `ls`."** That was the allow-list, but Claude Code also lets read-only commands through without asking. Agents read files with grep, cat, head and `sed -n` about 1,500 times in the 222 runs with event logs, and Claude Code refused 128 other commands. Only three calls ran another program, all in self-check runs. No run in another setup rendered its page, so the comparisons are not affected.
3. **"There is no Tag entry" in SDS's Storybook docs.** There is. The docs list included Tag in 59 of 60 Storybook MCP runs, and 11 runs opened it.

v1.1 also adds:

- [Pages as the unit](#pages-as-the-unit): the planned comparisons counted by page.
- [Other viewport widths](#other-viewport-widths): fidelity measured again at 1024px and 1440px with the new `widths` command.
- Where the self-check's gain comes from, and what it costs in code quality (finding 1).
- A headline that says the gain is shown on these six pages.
