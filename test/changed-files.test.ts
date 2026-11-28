import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { changedFiles } from "../src/score/changed-files.js";

function tree(root: string, files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }
}

describe("changedFiles", () => {
  const base = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
  const reference = path.join(base, "reference");
  const workspace = path.join(base, "workspace");
  const target = "src/examples/FAQs.tsx";
  tree(reference, {
    "package.json": "{}",
    "src/AGENTS.md": "rules",
    "src/theme.css": ":root {}",
    "src/examples/FAQs.tsx": "human version",
    "src/examples/Other.tsx": "x",
    "node_modules/pkg/index.js": "x",
  });

  it("lists what the agent added, modified and deleted besides its own page", () => {
    rmSync(workspace, { recursive: true, force: true });
    tree(workspace, {
      "package.json": '{"scripts":{}}',
      "src/theme.css": ":root {}",
      "src/examples/FAQs.tsx": "agent version",
      "src/examples/faqs.css": ".x {}",
      "node_modules/pkg/index.js": "changed, but installs are not compared",
    });
    expect(changedFiles(reference, workspace, target)).toEqual({
      added: ["src/examples/faqs.css"],
      modified: ["package.json"],
      deleted: ["src/examples/Other.tsx"],
    });
  });

  it("ignores harness files, task inputs, build output and removed rules files", () => {
    rmSync(workspace, { recursive: true, force: true });
    tree(workspace, {
      "package.json": "{}",
      "src/theme.css": ":root {}",
      "src/examples/Other.tsx": "x",
      "CLAUDE.md": "@src/AGENTS.md",
      "harness.html": "",
      "src/__harness.tsx": "",
      "vite.harness.config.ts": "",
      "dist-harness/index.html": "",
      "task/FAQs.png": "",
      "task/preview.png": "",
    });
    expect(changedFiles(reference, workspace, target)).toEqual({
      added: [],
      modified: [],
      deleted: [],
    });
  });
});
