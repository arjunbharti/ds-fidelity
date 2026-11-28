import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { renderDifferences } from "../render/compare.js";
import { renderPage } from "../render/render.js";
import { readRender } from "../render/types.js";
import { displayPath, pageFile } from "../study/paths.js";
import { cloneDirectory } from "../workspace/clone.js";
import { CONFIG_OPTION, loadStudy, type Study } from "./shared.js";

const STORYBOOK_PATCH = "storybook10-upgrade.patch";

const sh = (command: string, args: string[], cwd?: string) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

function checkout({ config, paths }: Study) {
  if (existsSync(paths.sds)) return;
  sh("git", ["clone", config.designSystem.repository, paths.sds]);
  sh("git", ["-C", paths.sds, "checkout", "-q", config.designSystem.commit]);
  sh("npm", ["install"], paths.sds);
}

function storybookCopy({ paths }: Study) {
  if (existsSync(paths.storybook)) return;
  cloneDirectory(paths.sds, paths.storybook);
  sh("git", ["-C", paths.storybook, "apply", path.join(paths.patches, STORYBOOK_PATCH)]);
  sh("npm", ["install"], paths.storybook);
}

/**
 * Renders the human-written pages on this machine and compares them with the study's stored
 * renders. Fonts and Chromium builds move text by a pixel or two, and fidelity is scored against
 * the stored renders, so a mismatch here means scores on this machine are not comparable.
 */
async function checkReferenceRenders({ config, paths }: Study) {
  const outDir = path.join(paths.work, "reference-renders");
  let mismatches = 0;
  for (const page of config.pages) {
    const fresh = await renderPage(paths.reference, page, path.join(outDir, page));
    const differences = renderDifferences(readRender(pageFile(paths, page, ".render.json")), fresh);
    if (differences.length) mismatches++;
    const verdict = differences.length
      ? `differs from the study's reference render:\n    ${differences.slice(0, 5).join("\n    ")}`
      : "matches the study's reference render";
    console.log(`${page}: ${verdict}`);
  }
  if (mismatches) {
    console.log(
      `\n${mismatches} of ${config.pages.length} reference renders differ on this machine, so fresh ` +
        `fidelity scores may not match the study's. The new renders are in ${displayPath(paths, outDir)}.`,
    );
  }
}

export const fetchCommand: Command = {
  name: "fetch",
  summary: "Check out the design system at the pinned commit and verify the reference renders",
  usage: "fetch [--storybook] [--config <file>]",
  async run(args) {
    const { values } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      storybook: { type: "boolean" },
    });
    const study = loadStudy(values.config);
    checkout(study);
    if (!existsSync(study.paths.reference)) cloneDirectory(study.paths.sds, study.paths.reference);
    if (values.storybook) {
      storybookCopy(study);
      const dir = displayPath(study.paths, study.paths.storybook);
      console.log(`Start Storybook with: (cd ${dir} && npm run storybook)  # MCP on :6006/mcp`);
    }
    await checkReferenceRenders(study);
  },
};
