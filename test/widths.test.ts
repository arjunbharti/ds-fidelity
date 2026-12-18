import { describe, expect, it } from "vitest";
import { UsageError } from "../src/command.js";
import { parseWidths } from "../src/commands/widths.js";
import { readRender, type WidthLayouts } from "../src/render/types.js";
import type { ScoredRun } from "../src/report/load.js";
import { widthsMarkdown } from "../src/report/markdown.js";
import { compareAtWidths, scoreWidths, type WidthsFile } from "../src/report/widths.js";
import { readScore, type FullScore, type ScoreRecord } from "../src/score/record.js";
import { loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";
import { parseRunId } from "../src/study/runs.js";

const config = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);
const faqsRef = readRender("study/sds/pages/FAQs.render.json").layout!;
const faqsRun = readRender("test/fixtures/renders/FAQs-bare-opus-1.render.json").layout!;

/** A real passing run (FAQs-rules-opus-3), relabelled as another run of FAQs. */
const passing = readScore("test/fixtures/scores/FAQs-rules-opus-3.score.json") as FullScore;
const scored = (id: string, score: ScoreRecord = passing): ScoredRun => ({
  key: parseRunId(config, id),
  id,
  score,
  pass: true,
  builds: true,
  hygiene: true,
  fidelity: score.fileExists ? (score.fidelity?.score ?? 0) : 0,
  stream: null,
});

describe("parseWidths", () => {
  it("sorts and dedupes whole-pixel widths", () => {
    expect(parseWidths("1440, 1024,1280,1024")).toEqual([1024, 1280, 1440]);
  });

  it("refuses anything that is not a sensible width", () => {
    for (const bad of ["", "wide", "1024.5", "100", "1024,"]) {
      expect(() => parseWidths(bad)).toThrow(UsageError);
    }
  });
});

describe("scoreWidths", () => {
  const both = (layout: typeof faqsRef): WidthLayouts => ({
    build: true,
    layouts: { 1024: layout, 1280: layout },
  });

  it("scores each run against the human-written page at the same width", () => {
    const file = scoreWidths([1024, 1280], { FAQs: both(faqsRef) }, [
      { id: "FAQs-bare-opus-1", page: "FAQs", layouts: both(faqsRun) },
      { id: "FAQs-bare-opus-2", page: "FAQs", layouts: both(faqsRef) },
    ]);
    // the stored fidelity of FAQs-bare-opus-1 is 0.8
    expect(file.runs["FAQs-bare-opus-1"]).toEqual({ "1024": 0.8, "1280": 0.8 });
    expect(file.runs["FAQs-bare-opus-2"]).toEqual({ "1024": 1, "1280": 1 });
  });

  it("leaves a width null when the run or the reference was not measured there", () => {
    const file = scoreWidths([1024, 1280], { FAQs: both(faqsRef) }, [
      { id: "FAQs-bare-opus-1", page: "FAQs", layouts: null },
      {
        id: "FAQs-bare-opus-2",
        page: "FAQs",
        layouts: { build: true, layouts: { 1280: faqsRun } },
      },
    ]);
    expect(file.runs["FAQs-bare-opus-1"]).toEqual({ "1024": null, "1280": null });
    expect(file.runs["FAQs-bare-opus-2"]).toEqual({ "1024": null, "1280": 0.8 });
  });
});

describe("compareAtWidths", () => {
  const runs = [
    scored("FAQs-render-opus-1"),
    scored("FAQs-rules-opus-1"),
    scored("FAQs-rules-opus-2", { ...passing, fileExists: false } as ScoreRecord),
  ];
  const file: WidthsFile = {
    widths: [1024, 1280],
    runs: {
      "FAQs-render-opus-1": { "1024": 0.95, "1280": 1 },
      "FAQs-rules-opus-1": { "1024": 0.85, "1280": 1 },
      "FAQs-rules-opus-2": { "1024": null, "1280": null },
    },
  };
  const analysis = compareAtWidths(config, runs, file);

  it("checks the study's width against the stored fidelity, skipping unwritten pages", () => {
    expect(analysis.check).toEqual({ compared: 2, matches: 2, unmeasured: 0 });
  });

  it("applies the pass rule with the fidelity measured at each other width", () => {
    expect(analysis.byWidth.map((w) => w.width)).toEqual([1024]);
    const selfCheck = analysis.byWidth[0]!.comparisons.find((c) => c.id === "selfCheckVsRules")!;
    const pooled = selfCheck.groups.find((g) => g.group === "pooled")!;
    expect(pooled).toMatchObject({ passes: 1, n: 1, baselinePasses: 0, baselineN: 2 });
  });

  it("counts a written page that could not be measured as failing, and says so", () => {
    const missing = compareAtWidths(config, runs, {
      ...file,
      runs: { ...file.runs, "FAQs-render-opus-1": { "1024": null, "1280": 1 } },
    });
    expect(missing.check.unmeasured).toBe(1);
    const md = widthsMarkdown(config, missing);
    expect(md).toContain(
      "Measured again at 1280px, 2 of 2 runs got exactly their stored fidelity.",
    );
    expect(md).toContain("1 run could not be measured at some width");
    expect(md).toContain(
      "| 1024px | render vs rules | 0/0 vs 0/0, p = 1.0 | 0/1 vs 0/2, p = 1.0 |",
    );
  });
});
