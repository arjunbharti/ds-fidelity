import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { renderDesignImage } from "../render/render.js";
import { readRender } from "../render/types.js";
import { fidelity } from "../score/fidelity.js";
import { pixelDiff } from "../score/pixel-diff.js";
import { designImage, displayPath, pageFile } from "../study/paths.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

/** One page's design image, and how far it is from the reference render the scorer uses. */
export interface DesignImageRecord {
  page: string;
  browser: string;
  fonts: string[];
  /** share of pixels that differ from the reference render, as the scorer's pixel diff counts */
  mismatchPct: number | null;
  /** the scorer's fidelity of the image's own layout against the reference layout */
  fidelity: number;
}

export const DESIGN_MANIFEST = "images.json";

export const designCommand: Command = {
  name: "design",
  summary: "Make the design images for a study whose config names another browser and fonts",
  usage: "design [--config <file>]",
  async run(args) {
    const { values } = parseCommandArgs(args, CONFIG_OPTION);
    const { config, paths } = loadStudy(values.config);
    if (!config.design) {
      console.error("This study gives agents the reference renders in pages/; nothing to make.");
      return 1;
    }
    if (!existsSync(paths.reference)) {
      console.error(
        `No reference copy at ${displayPath(paths, paths.reference)}. Run fetch first.`,
      );
      return 1;
    }
    const records: DesignImageRecord[] = [];
    // the human-written pages share one workspace, so one at a time
    for (const page of config.pages) {
      const out = designImage(paths, page);
      const render = await renderDesignImage(paths.reference, page, out, config.design);
      const reference = readRender(pageFile(paths, page, ".render.json"));
      records.push({
        page,
        browser: render.browser,
        fonts: render.fonts,
        mismatchPct: pixelDiff(pageFile(paths, page, ".png"), out)?.mismatchPct ?? null,
        fidelity: +fidelity(reference.layout!, render.layout).score.toFixed(4),
      });
      console.log(JSON.stringify(records.at(-1)));
    }
    const manifest = path.join(paths.design, DESIGN_MANIFEST);
    writeFileSync(manifest, `${JSON.stringify(records, null, 1)}\n`);
    console.log(`Wrote ${records.length} design images and ${displayPath(paths, manifest)}.`);
  },
};
