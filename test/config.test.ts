import { describe, expect, it } from "vitest";
import { ShapeError, readJson } from "../src/json.js";
import { loadBriefs } from "../src/study/briefs.js";
import { loadConfig, parseConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";
import { allRuns, parseRunId, runId } from "../src/study/runs.js";

const paths = studyPaths(DEFAULT_CONFIG);
const config = loadConfig(paths.configFile);

describe("study config", () => {
  it("describes the 6 x 4 x 2 x 5 matrix", () => {
    const ids = allRuns(config).map(runId);
    expect(ids).toHaveLength(240);
    expect(new Set(ids).size).toBe(240);
  });

  it("runs one repetition of the whole matrix at a time, as the study did", () => {
    const ids = allRuns(config).map(runId);
    expect(ids.slice(0, 7)).toEqual([
      "FAQs-bare-sonnet-1",
      "ProductDetails-bare-sonnet-1",
      "PricingGrid-bare-sonnet-1",
      "WelcomeHero-bare-sonnet-1",
      "PanelSections-bare-sonnet-1",
      "ProductGrid-bare-sonnet-1",
      "FAQs-rules-sonnet-1",
    ]);
    expect(ids[24]).toBe("FAQs-bare-opus-1");
    expect(ids[48]).toBe("FAQs-bare-sonnet-2");
  });

  it("has design notes for every page", () => {
    expect([...loadBriefs(paths.briefs, config).keys()]).toEqual(config.pages);
  });

  it("parses run IDs and rejects ones outside the study", () => {
    expect(parseRunId(config, "FAQs-render-opus-3")).toEqual({
      page: "FAQs",
      setup: "render",
      model: "opus",
      rep: 3,
    });
    for (const id of ["FAQs-render-opus-6", "FAQs-other-opus-1", "Demo-bare-opus-1", "FAQs-bare"]) {
      expect(() => parseRunId(config, id)).toThrow(/not a run in this study/);
    }
  });

  it("rejects configs that would make run IDs ambiguous or comparisons dangling", () => {
    const raw = readJson(paths.configFile) as { pages: string[]; comparisons: object[] };
    expect(() => parseConfig({ ...raw, pages: ["Product-Details"] })).toThrow(ShapeError);
    expect(() => parseConfig({ ...raw, pages: ["FAQs", "FAQs"] })).toThrow(/appears twice/);
    const dangling = [{ id: "x", setup: "render", baseline: "nope" }];
    expect(() => parseConfig({ ...raw, comparisons: dangling })).toThrow(/unknown setup "nope"/);
  });
});
