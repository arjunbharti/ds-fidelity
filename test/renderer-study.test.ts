import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DESIGN_MANIFEST, type DesignImageRecord } from "../src/commands/design.js";
import { buildPrompt } from "../src/agent/prompt.js";
import { loadConfig, parseConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, designImage, studyPaths } from "../src/study/paths.js";
import { allRuns, runId } from "../src/study/runs.js";

const RENDERER_CONFIG = "study/sds-renderer/config.json";
const v1 = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);
const v1Paths = studyPaths(DEFAULT_CONFIG);
const config = loadConfig(studyPaths(RENDERER_CONFIG).configFile);
const paths = studyPaths(RENDERER_CONFIG, process.cwd(), config);
const bytes = (file: string) => readFileSync(file);

describe("the renderer study", () => {
  it("is 6 pages x 3 setups x 2 models x 3 reps, in work/renderer and results/renderer", () => {
    const ids = allRuns(config).map(runId);
    expect(ids).toHaveLength(108);
    expect(new Set(ids).size).toBe(108);
    expect(path.relative(paths.root, paths.runs)).toBe(path.join("work", "renderer", "runs"));
    expect(path.relative(paths.root, paths.results)).toBe(path.join("results", "renderer"));
  });

  it("scores against the first study's reference renders, byte for byte", () => {
    expect(readdirSync(paths.pages)).toEqual(readdirSync(v1Paths.pages));
    for (const file of readdirSync(v1Paths.pages)) {
      expect(
        bytes(path.join(paths.pages, file)).equals(bytes(path.join(v1Paths.pages, file))),
      ).toBe(true);
    }
    expect(bytes(paths.briefs).equals(bytes(v1Paths.briefs))).toBe(true);
    expect(config.passThreshold).toBe(v1.passThreshold);
    expect(config.pages).toEqual(v1.pages);
    expect(config.models).toEqual(v1.models);
  });

  it("keeps the rules and self-check setups and the prompt exactly as the first study ran them", () => {
    expect(config.prompt).toBe(v1.prompt);
    expect(config.allowedTools).toEqual(v1.allowedTools);
    for (const id of ["rules", "render"]) {
      expect(config.setups.find((s) => s.id === id)).toEqual(v1.setups.find((s) => s.id === id));
    }
  });

  it("gives the placebo the self-check's last sentence and rules, but no tool", () => {
    const placebo = config.setups.find((s) => s.id === "placebo")!;
    const render = config.setups.find((s) => s.id === "render")!;
    expect(placebo).toMatchObject({ rulesFiles: true, selfCheck: false, allowedTools: [] });
    expect(placebo.mcpServers).toBeUndefined();
    const prompt = buildPrompt(config, placebo, "FAQs", "notes");
    expect(prompt).toMatch(/iterate until it matches the design\.$/);
    expect(prompt).not.toMatch(/preview/);
    expect(render.prompt).toMatch(/Iterate until it matches the design\.$/);
  });

  it("fixes the three comparisons before any run", () => {
    expect(config.comparisons).toEqual([
      { id: "selfCheckVsRules", setup: "render", baseline: "rules" },
      { id: "selfCheckVsPlacebo", setup: "render", baseline: "placebo" },
      { id: "placeboVsRules", setup: "placebo", baseline: "rules" },
    ]);
  });

  it("has a WebKit design image with Inter for every page, that would pass if copied exactly", () => {
    const manifest = JSON.parse(
      readFileSync(path.join(paths.design, DESIGN_MANIFEST), "utf8"),
    ) as DesignImageRecord[];
    expect(manifest.map((r) => r.page)).toEqual(config.pages);
    for (const record of manifest) {
      expect(readdirSync(paths.design)).toContain(path.basename(designImage(paths, record.page)));
      expect(record.browser).toMatch(/^webkit /);
      expect(record.fonts).toContain("Inter");
      // no longer the scorer's own pixels, but the same layout as far as the scorer can tell
      expect(record.mismatchPct).toBeGreaterThan(1);
      expect(record.fidelity).toBeGreaterThanOrEqual(config.passThreshold);
    }
  });

  it("rejects design options that would point outside the study or at an unknown browser", () => {
    const raw = JSON.parse(readFileSync(paths.configFile, "utf8")) as { design: object };
    const withDesign = (design: object) => parseConfig({ ...raw, design });
    expect(() => withDesign({ folder: "../sds/pages", browser: "webkit" })).toThrow(/one folder/);
    expect(() => withDesign({ folder: "design", browser: "safari" })).toThrow(/one of chromium/);
    expect(() => parseConfig({ ...raw, output: "../x" })).toThrow(/letters and digits/);
  });
});
