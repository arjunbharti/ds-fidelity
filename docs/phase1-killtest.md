# Phase 1 kill test: do coding agents follow a design system _and_ match the design?

Date: 27 Nov 2026. Everything ran locally on one machine.

## Question

Is there still a headline number for an open "design-system fidelity" harness on Figma's SDS?

The only open one-off benchmark reports that a rules file lifts component reuse from 32% to 99% on SDS. 21st's Design System Bench scores reuse only and doesn't check builds. If SDS with its own rules file is already near-perfect, with no spread between runs, the harness has nothing to show on SDS.

**Kill rule (fixed before any run):**

- **KILL** if, with SDS's shipped `AGENTS.md` loaded, every run builds and matches the human reference on reuse, adds zero hardcoded values, and the runs barely differ from each other.
- **CONTINUE** if a real gap shows up between setups or between runs.

## Setup

**Design system and tasks**

- Repo: `figma/sds` (MIT) at commit `05525f7` (2 Oct 2026).
- Three tasks taken from SDS's own hand-written example pages, which serve as human references: FAQs (simple), ProductDetails (many components) and PricingGrid (needs the data hooks).
- Each task's file is deleted from the agent's workspace. Nothing else in the repo contains it (checked with grep).
- **Input:** a 1280px screenshot of the reference plus short design notes, standing in for Figma annotations. There is no Figma MCP, because it needs a Figma token.

**Agent**

- Claude Code 2.1.332, headless (`claude -p`), Sonnet.
- Isolation:
  - user settings, plugins and MCP servers are off
  - edits are allowed only inside the workspace
  - Bash is limited to `npx tsc` and `ls` by the allow-list (Claude Code still lets read-only commands such as grep and cat through; see the corrections in the Phase 2 write-up)
- The agent can't run a browser, so it never sees its own render.

**Two setups**

- **bare:** every `AGENTS.md` removed.
- **rules:** SDS's 10 shipped `AGENTS.md` files imported through `CLAUDE.md`.

3 runs per task × setup = **18 runs**, averaging 29 s each and about $2.93 in total at API prices.

**What the scorer checks** (`src/score/`, `src/render/`)

- **Builds:** `vite build` passes, 0 TypeScript errors in the new file (the repo's 7 existing library errors are ignored), and no page errors.
- **Hygiene:**
  - the share of JSX that comes from SDS
  - raw elements used where SDS has an equivalent
  - inline `style`
  - hardcoded hex, rgb or px/rem values
  - new CSS files, local components and edits to the library
- **Accessibility:** axe (Playwright) compared with the reference.
- **Visual:** pixelmatch percentage against the reference screenshot. External requests are blocked on both sides.

## Results

| Task           | Setup | Hygiene-clean runs                                         | SDS share of JSX | Visual mismatch % (min–max, median) | axe nodes (ref) |
| -------------- | ----- | ---------------------------------------------------------- | ---------------- | ----------------------------------- | --------------- |
| FAQs           | bare  | **0/3** (inline styles, raw `<p>` ×5, a hardcoded `50rem`) | 0.71–0.95        | 20.6–51.0 (27.8)                    | 0,1,0 (0)       |
| FAQs           | rules | 2/3 (one added `faqs.css` with `max-width: 50rem`)         | 1.00             | 15.4–25.2 (25.2)                    | 0,0,0 (0)       |
| PricingGrid    | bare  | 3/3                                                        | 1.00             | **1.6–7.4 (2.8)**                   | 0,0,0 (0)       |
| PricingGrid    | rules | 3/3                                                        | 1.00             | **14.0–15.6 (14.9)**                | 0,0,0 (0)       |
| ProductDetails | bare  | 3/3                                                        | 1.00             | 0.0–50.4 (39.0)                     | 3,3,2 (2)       |
| ProductDetails | rules | 3/3                                                        | 1.00             | 0.2–4.1 (3.3)                       | 3,3,3 (2)       |

Human reference SDS share: FAQs 0.79 (it uses raw `<a>` and `<code>`), ProductDetails 0.84, PricingGrid 1.00.

## Findings

1. **Reuse on SDS is solved with a rules file, which agrees with the 32% → 99% claim.** The SDS share was 1.00 in 9/9 rules runs, above the human reference on FAQs. Without rules, FAQs failed hygiene in 3/3 runs. So a benchmark that scores reuse alone, as 21st's does, has little left to show on SDS.
2. **Matching the design is not solved, even when the code is clean.**
   - **FAQs:** 6/6 runs missed the centred column (the reference uses `FlexItem size="major"` inside `Flex type="third"`). The one run that tried to fix it added a CSS file with a hardcoded `50rem`. It traded design-system compliance for fidelity.
   - **ProductDetails:** 5/6 runs used the default solid `Tag` instead of the light `secondary` variant shown in the design. That variant also fails WCAG contrast (`#ebffee` on `#14ae5c`), so axe catches it while pixel diff scores it at only 0.2%.
   - **ProductDetails-bare-2:** no image, the wrong section background, and full-width layout (50% mismatch). It was still 100% SDS components with 0 hardcoded values.
3. **The rules file is not uniformly good.**
   - It helped hygiene on FAQs and visual fidelity on ProductDetails (median 39.0% → 3.3%).
   - It made PricingGrid layout worse in 3/3 runs (median 2.8% → 14.9%): the cards were squeezed to the left and the toggle wasn't centred. The cause hasn't been diagnosed yet.
4. **The spread between runs is large:** 0.0–50.4% on ProductDetails without rules, and 15.4–25.2% on FAQs with rules. Single-run benchmarks, like the one-off 32% → 99% repo, can't see this.

**Verdict: CONTINUE, with the headline changed.**

- The SDS-with-rules case is near-perfect on reuse, so the reuse-only angle is dead.
- The kill rule fails on fidelity: 6/6 FAQs runs missed the layout, 5/6 ProductDetails runs used the wrong variant, the rules file made PricingGrid worse in 3/3, and the runs differ widely.
- The open gap is **"agents write design-system-clean code that doesn't look like the design"**, and nobody publicly measures it across runs.

## Caveats

- **Small sample:** n = 3 per cell, 3 tasks, 1 model, 1 agent. Every number above is directional.
- **No visual feedback loop:** input was a screenshot plus notes, not Figma MCP. With a browser or a screenshot tool, agents might fix their own layout, which Braintrust's "self-checks do not help" finding says they won't. That is testable next.
- **Pixel diff is a coarse metric.** It over-weights small shifts (a narrower column gives 25%) and under-weights semantic errors (a wrong variant gives 0.2%). v1 needs a layout/box-level comparison and a prop check (variant, scheme, `Flex type`) against the reference.
- **The human reference isn't perfect.** It uses raw `<a>` and `<code>`, and SDS's own select placeholder fails contrast; those 2 axe nodes appear in every run and in the reference.
- **Isolation is incomplete.** Without `--bare`, which needs an API key, user-level skills may still load. Settings, plugins, MCP and auto-memory directories differ per workspace.

## Reproduce

These 18 runs are the Sonnet `bare` and `rules` runs 1–3 of FAQs, ProductDetails and PricingGrid in the Phase 2 data, which reused them with the same prompt. The README explains how to re-score them.

## Plan for Phase 2

1. **Better metrics:** a box-level layout diff of matched SDS components, plus prop and variant correctness against the reference. Keep pixel diff as a secondary measure.
2. **Two more setups:**
   - a render-and-compare loop (the agent gets a screenshot tool), to test "self-checks don't help"
   - Storybook MCP
3. **Wider coverage:**
   - all 7 SDS examples
   - a second model (Opus), and Codex if it's available
   - 5 runs per cell
