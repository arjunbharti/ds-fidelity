import { readFileSync } from "node:fs";
import path from "node:path";
import { readRender } from "../render/types.js";
import { componentFile } from "../sds.js";
import type { StudyConfig } from "../study/config.js";
import { pageFile, type StudyPaths } from "../study/paths.js";
import { hardcodedValues } from "./hardcoded-values.js";
import { analyzeTsx } from "./tsx-usage.js";

/** The same code checks on the human-written pages, for comparison (they use some raw HTML too). */
export function referenceScores(config: StudyConfig, paths: StudyPaths) {
  const scores: Record<string, object> = {};
  for (const page of config.pages) {
    const file = path.join(paths.reference, componentFile(page));
    const tsx = readFileSync(file, "utf8");
    const usage = analyzeTsx(file, tsx);
    scores[page] = {
      sdsElements: usage.sdsElements,
      intrinsicElements: usage.intrinsicElements,
      sdsShare: +(
        usage.sdsElements / Math.max(1, usage.sdsElements + usage.intrinsicElements)
      ).toFixed(3),
      bypassed: usage.bypassed,
      bypassedTags: usage.bypassedTags,
      styleProps: usage.styleProps,
      hardcoded: hardcodedValues(tsx, false).hardcoded,
      axeTotal: readRender(pageFile(paths, page, ".render.json")).axe!.total,
    };
  }
  return scores;
}
