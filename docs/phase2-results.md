# Phase 2: what actually helps coding agents build a design correctly on a design system?

Date: 27 Nov 2026. Everything ran locally on one machine.

## Headline

Across 240 runs on Figma's open-source Simple Design System (6 pages × 4 setups × 2 models × 5 runs), the one thing that clearly helped was giving the agent a way to **screenshot its own page and compare it with the design**.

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

**What "pass" means.** The definition was fixed before the matrix finished. A run passes only if all four of these hold:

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

1. **The self-check helped on both models and almost every page.**
   - **Results:** median fidelity went from 0.85 to 0.98 on Sonnet and from 0.93 to 0.995 on Opus, and the median pixel diff fell to 0%.
   - **Usage:** every self-check run used the tool at least once; the median was 2 renders.
   - **Cost:** 30–40% more ($0.23 vs $0.17 for Sonnet, $0.47 vs $0.36 for Opus at API prices) and about twice the time (61–64 s vs 28–43 s).
   - **Comparison with Braintrust:** Braintrust found "self-checks do not help" in its Paper vs Figma MCP comparison. This setup differs (screenshot plus notes as input, a headless render tool, a different scorer), so the two results don't contradict each other directly. They do disagree.
2. **A rules file cleans the code but doesn't make the design match.**
   - SDS's own `AGENTS.md` took Sonnet's hygiene from 15/30 to 29/30 (p = 0.00006).
   - Pass rates barely moved: 7 → 9 for Sonnet and 11 → 15 for Opus, neither significant. The failures moved from hygiene to layout.
   - On PricingGrid, Sonnet with rules squeezed the cards to the left in most runs (1/5 pass vs 4/5 without rules).
3. **Storybook MCP added nothing on SDS.**
   - Agents called it (median 4–5 successful MCP calls per run), but pass rates were no better than rules alone.
   - Caveat: SDS's stories don't document every component (there is no Tag entry, for example), and Storybook had to be upgraded from 8.6 to 10.6 in a separate copy to run the addon.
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

## Setup

**Design system and input**

- SDS (MIT) at commit `05525f7`. Six of its hand-written example pages serve as human references; `Demo.tsx` is empty and was skipped.
- Each page's file is deleted from the agent's workspace.
- The agent gets a 1280px screenshot of the reference plus short design notes standing in for Figma annotations. There is no Figma MCP.

**Agent and isolation**

- Claude Code 2.1.332 headless (`claude -p`), Sonnet and Opus, one isolated workspace per run (APFS clones).
- User settings, plugins and MCP servers off, except the Storybook MCP in its own setup.
- Edits only inside the workspace. The only Bash allowed is `npx tsc` and `ls`, plus `npm run preview:design` in the self-check setup.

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
- **Self-check advantage partly built in.** The self-check tool uses the same renderer as the scorer (1280px, external images blocked). Some of its gain may be "seeing what the grader sees", so the gain in a real project may be smaller.
- **These rules are my own calls.**
  - Hygiene: an inline style built only from tokens still fails, and a local helper that only composes SDS components passes.
  - Pass threshold: fixed at 0.90 before the results came in.
  - Sensitivity: changing the helper rule after Phase 2 changed hygiene in 17 runs, and pass rates moved by at most +4 per cell (Opus self-check went from 21 to 25). Under the stricter rule:
    - Sonnet's self-check gain still holds: 20/30 vs 9/30, p = 0.009.
    - The pooled gain still holds: 41/60 vs 24/60, p = 0.003.
    - Opus alone does not: 21/30 vs 15/30, p = 0.19.
    - So the Opus-only result depends on this scoring choice.
- **Fidelity checks look, not behaviour.** It ignores interactions (toggles, sorting) and mobile layouts.
- **Small sample.** There are 5 runs per page × setup × model, so per-page cells are noisy; read the pooled rows.

## Reproduce

```sh
npm ci && npx playwright install chromium
npx ds-fidelity fetch --storybook          # SDS at 05525f7, a pristine copy, and the Storybook 10 copy
npx ds-fidelity setup                      # one workspace per page × setup × model × run
(cd work/sds-storybook10 && npm run storybook) &   # the MCP server the sbmcp setup uses, on :6006
npx ds-fidelity run --concurrency 6
npx ds-fidelity score --concurrency 4
npx ds-fidelity report
```
