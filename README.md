# ds-fidelity

What actually helps a coding agent build a design correctly on a design system?

By Arjun Bharti. Results site: https://arjunbharti.github.io/ds-fidelity/

![Pass rates for the four setups, one cell per run](docs/hero.png)

I ran Claude Code headless 240 times on Figma's open-source [Simple Design System](https://github.com/figma/sds) (SDS): 6 pages × 4 setups × 2 models (Sonnet and Opus) × 5 runs. Each run gets a 1280px screenshot of one of SDS's example pages and short design notes, and has to rebuild the page with SDS components and tokens.

## What I found

- **Letting the agent screenshot its own page was the one clear win on these six pages, and what it fixed was gross layout. A follow-up with the design rendered in another browser found a smaller gain that it couldn't confirm.** With a command that renders its page so it can compare it with the design, 46 of 60 runs passed, against 24 of 60 with SDS's rules file alone (Fisher's exact test, p = 0.0001; Sonnet 21/30 vs 9/30, p = 0.004; Opus 25/30 vs 15/30, p = 0.013).
  - The gain is almost all horizontal layout: in at least 22 of the 30 rules-only runs that missed the design, some text sat 100px or more out of place.
  - It held when every page was measured again at 1024px, a width the agent never saw: 45 vs 25 passes (p = 0.0004). At 1440px the pages hardly change, so that width tests little.
  - It beat the rules file on 4 of the 6 pages, tied on one and lost on one, so whether it holds on other pages needs more pages (see Limitations).
  - It costs 30–40% more ($0.23 vs $0.17 for Sonnet, $0.47 vs $0.36 for Opus at API prices), takes longer (a median of 61 s vs 28 s per run for Sonnet and 64 s vs 43 s for Opus), and the code came out a little less clean (47 vs 55 of 60 clean runs).
  - The follow-up ([results](docs/renderer-test-results.md), 108 runs, its plan fixed before any run) gave the agent a design image rendered in WebKit with SDS's web fonts, so it could no longer match the scorer's own pixels. The self-check passed 25 of 36 runs against 17 of 36 with the rules file: +22 points (95% CI −0.5 to +42, p = 0.09), too few runs to say whether the gain holds. Sonnet's held (11/18 vs 4/18, p = 0.04) and Opus's didn't (14/18 vs 13/18). The tool beat a setup told to iterate without it (p = 0.03), and that instruction alone did nothing.
- **The rules file cleans the code but doesn't make the page match.** Sonnet's clean-code runs went from 15/30 to 29/30 (p = 0.00006), but its passes only went from 7 to 9 (p = 0.77), and Opus's from 11 to 15 (p = 0.43). The failures moved from hard-coded CSS to pages that look wrong.
- **Storybook MCP showed no gain on SDS:** 20 of 60 passes, against 24 of 60 for the rules file alone (Sonnet p = 0.55, Opus p = 1.0). With 60 runs a side only a large difference would show, so read this as no large effect, not as no effect.
- **Agents trade design-system compliance for fidelity.** On the FAQs page, 28 of 40 runs matched the centred column, but 26 of them did it with custom CSS or inline styles. Only 2 used SDS's own layout props.

The full write-up, with per-page tables and the caveats, is in [docs/phase2-results.md](docs/phase2-results.md). The 18-run pilot that came first is in [docs/phase1-killtest.md](docs/phase1-killtest.md).

**v1.1 (11 Dec 2026)** corrects three statements in v1.0 and adds the page-level analysis and the scores at other widths. What changed and why is in [Corrections](docs/phase2-results.md#corrections-v11-11-dec-2026).

**v1.2 (24 Dec 2026)** adds the renderer test: does the self-check still help when the design image comes from another browser? Its [plan](docs/renderer-test-plan.md) was fixed before any run; the [results](docs/renderer-test-results.md) say it couldn't tell.

## What a pass means

The four parts and the 0.90 threshold were set before the matrix finished. Which local helper components count as clean code was changed after it (see Limitations). A run passes only if all four hold:

- **It builds:** `vite build` passes, no new type errors, no runtime errors.
- **Clean code:** no inline styles, no hard-coded colours or sizes, no new CSS files, no raw HTML where SDS has a component, no home-made components that render raw HTML, no edits to the design system.
- **Matches the design:** fidelity of at least 0.90, the mean of five checks against the human-written page: text present, horizontal alignment, vertical alignment, typography, and look-defining variants such as `tag-variant-*`.
- **No new accessibility problems:** no more axe violations than the human-written page.

## Re-score the published runs

You need Node 20 or later. The run data (scores, renders, screenshots, the files each agent wrote, and the full event log of every run except the 18 pilot runs) is one archive attached to the [v1.0 release](https://github.com/arjunbharti/ds-fidelity/releases/tag/v1.0). The files each agent wrote are also committed here, one folder per run in [study/sds/runs/](study/sds/runs). On the results site, each run links to its code here and to its event log, which the site serves itself.

```sh
npm ci
npx ds-fidelity data ds-fidelity-sds-240-runs.tar.gz   # unpacks into results/
npx ds-fidelity report                                 # results/summary.md and summary.json
```

`report` rebuilds the tables, medians, Fisher's exact tests (with a 95% interval for each pooled difference) and page-level sign tests from the score files. To run the scorer itself again (type check, Vite build, render, hygiene, fidelity, axe):

```sh
npx playwright install chromium
npx ds-fidelity fetch            # SDS at 05525f7 into work/, then renders the six reference pages
npx ds-fidelity setup --restore  # one workspace per run, with the files its agent wrote
npx ds-fidelity score --concurrency 4
npx ds-fidelity widths --concurrency 4   # fidelity again at 1024px and 1440px, into results/widths.json
npx ds-fidelity report                   # includes the other widths once results/widths.json exists
```

`widths` builds every page again and measures it at widths the agent never saw, against the human-written page measured at the same width. It measures at 1280px too and reports how many runs got their stored fidelity back, so you can see that the new measurements agree with the old ones.

Each workspace is a full copy of SDS, `node_modules` included. On macOS that is an APFS clone and takes no extra space; elsewhere it is about 300 MB, so pass run IDs to `setup` and `score` (for example `FAQs-render-opus-1`) to work on a few runs at a time.

Fidelity is measured in pixels, so `fetch` compares its renders of the human-written pages with the stored ones and tells you if fonts or Chromium on your machine move anything. `score --reuse-renders` skips rendering and scores against the stored renders.

## Run your own matrix

This needs [Claude Code](https://docs.claude.com/en/docs/claude-code). All 240 runs cost $72.02 at API prices.

```sh
npx ds-fidelity fetch --storybook                  # also the Storybook 10 copy for the MCP setup
npx ds-fidelity setup
(cd work/sds-storybook10 && npm run storybook) &   # serves the MCP endpoint on :6006
npx ds-fidelity run --concurrency 6                # skips finished runs, so it can be resumed
npx ds-fidelity score --concurrency 4
npx ds-fidelity report
```

The study is defined in [study/sds/config.json](study/sds/config.json): the pages, the setups (the sentence each one adds to the prompt and the tools it allows), the models, the number of runs, the pass threshold and the planned comparisons. Edit it to run a different matrix on SDS.

## Limitations

- One design system (small and well documented) and one agent (Claude Code). Results may not transfer to bigger or messier systems.
- The design the agent gets is the scorer's own render of the human-written page, and the self-check renders with the same browser and settings. So 42 of 60 self-check runs matched the design pixel for pixel, against 7 of 60 with the rules file. The gain held at widths the agent never saw. A follow-up gave the agent a design rendered in another browser, with SDS's web fonts, so it could no longer match the scorer's pixels. The self-check's gain was smaller and not significant (25 vs 17 of 36 passes, +22 points, 95% CI −0.5 to +42, p = 0.09), though it still beat a setup that got only its "iterate" instruction (p = 0.03), and that instruction alone did nothing. See the [renderer test](docs/renderer-test-results.md).
- The hygiene rules and the 0.90 threshold are judgement calls. The threshold was fixed before the results came in. The rule for local helper components was relaxed after them, which added 5 self-check passes and none for the rules file. Under the original rule the pooled gain still holds (41/60 vs 24/60, p = 0.003), and so does Sonnet's (p = 0.009); Opus's alone does not (p = 0.19).
- Fidelity checks how it looks on desktop widths (1280px, plus 1024px and 1440px with the `widths` command), not behaviour (toggles, sorting) or mobile layouts.
- Six pages, and runs of one page mostly agree: in 28 of 48 page × model × setup groups, every run passed or every run failed. The pooled tests describe these six pages. Page by page, the self-check beat the rules file on 4, tied on 1 and lost on 1 (sign test p = 0.38; with six pages it can't go below 0.031). FAQs (2 of 40 passes) and WelcomeHero (every run with the rules file passed) separate the setups least.

## Repository layout

| Path                  | What                                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `study/sds/`          | The study: config, design notes, a reference screenshot and render per page, the Storybook 10 patch, and the code each agent wrote (`runs/`)                        |
| `study/sds-renderer/` | The renderer test: the same pages and reference renders, design images rendered in WebKit with SDS's web fonts (`design/`), and the code each agent wrote (`runs/`) |
| `src/render/`         | Builds one page with Vite, screenshots it at 1280px, records visible text, typography and variants, runs axe                                                        |
| `src/score/`          | Hygiene from the TypeScript AST, fidelity against the reference render, pixel diff, `tsc`                                                                           |
| `src/agent/`          | The prompt, the Claude Code arguments and the event-stream summary                                                                                                  |
| `src/workspace/`      | One isolated workspace per run                                                                                                                                      |
| `src/report/`         | Pass rule, tables, medians; `src/stats/` has Fisher's exact test, the sign test and Newcombe's interval for a difference in rates                                   |
| `src/data/`           | The release archive: packing (with a privacy check) and unpacking                                                                                                   |
| `src/site-data/`      | The data behind the results site                                                                                                                                    |
| `site/`               | The results site (Vite and plain TypeScript) and its Playwright QA                                                                                                  |
| `test/`               | Vitest; runs without SDS or a browser                                                                                                                               |
| `docs/`               | The write-ups                                                                                                                                                       |

`work/`, `results/` and `release/` are generated and not committed.

To build the site after `data`: `npm --prefix site ci`, `npm run site:data`, then `npm --prefix site run build` (and `npm --prefix site run qa` to check it).

## Licence

MIT, see [LICENSE](LICENSE). SDS is © Figma and MIT-licensed; the reference screenshots are renders of its example pages.
