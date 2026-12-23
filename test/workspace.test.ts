import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, runDir, studyPaths } from "../src/study/paths.js";
import { parseRunId } from "../src/study/runs.js";
import { createWorkspace, restoreAgentFiles, saveAgentFiles } from "../src/workspace/setup-run.js";

const config = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);

function write(root: string, files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }
}

/** A stand-in design-system checkout and study folder in a temporary project. */
function project(options: Parameters<typeof studyPaths>[2] = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
  const paths = studyPaths("study/sds/config.json", root, options);
  write(paths.sds, {
    "package.json": JSON.stringify({ name: "sds", scripts: { build: "vite build" } }, null, 2),
    "src/AGENTS.md": "root rules",
    "src/ui/primitives/AGENTS.md": "primitive rules",
    "src/data/AGENTS.md": "data rules",
    "src/examples/FAQs.tsx": "the human-written page",
    "dist/index.html": "",
  });
  write(paths.pages, { "FAQs.png": "png" });
  write(path.join(path.dirname(paths.pages), "design"), { "FAQs.png": "design png" });
  return paths;
}

const read = (file: string) => readFileSync(file, "utf8");

describe("createWorkspace", () => {
  it("removes the page to build, adds the design and imports the rules files", () => {
    const paths = project();
    const key = parseRunId(config, "FAQs-rules-opus-1");
    expect(createWorkspace(config, paths, key)).toBe(true);
    const ws = runDir(paths, "FAQs-rules-opus-1");
    expect(existsSync(path.join(ws, "src/examples/FAQs.tsx"))).toBe(false);
    expect(existsSync(path.join(ws, "dist"))).toBe(false);
    expect(read(path.join(ws, "task/FAQs.png"))).toBe("png");
    expect(read(path.join(ws, "CLAUDE.md"))).toBe(
      "# Project instructions\n@src/AGENTS.md\n@src/data/AGENTS.md\n@src/ui/primitives/AGENTS.md\n",
    );
    expect(createWorkspace(config, paths, key)).toBe(false);
  });

  it("gives the agent the design image from the folder the config names", () => {
    const design = { folder: "design", browser: "webkit" as const };
    const paths = project({ output: "renderer", design });
    createWorkspace(config, paths, parseRunId(config, "FAQs-rules-opus-1"));
    const ws = runDir(paths, "FAQs-rules-opus-1");
    expect(path.relative(paths.root, ws)).toBe(
      path.join("work", "renderer", "runs", "FAQs-rules-opus-1"),
    );
    expect(read(path.join(ws, "task/FAQs.png"))).toBe("design png");
  });

  it("deletes every rules file when the setup has none", () => {
    const paths = project();
    createWorkspace(config, paths, parseRunId(config, "FAQs-bare-opus-1"));
    const ws = runDir(paths, "FAQs-bare-opus-1");
    expect(existsSync(path.join(ws, "src/AGENTS.md"))).toBe(false);
    expect(existsSync(path.join(ws, "src/ui/primitives/AGENTS.md"))).toBe(false);
    expect(existsSync(path.join(ws, "CLAUDE.md"))).toBe(false);
  });

  it("adds the self-check script, and restoring keeps it over the published package.json", () => {
    const paths = project();
    const key = parseRunId(config, "FAQs-render-opus-1");
    createWorkspace(config, paths, key);
    const ws = runDir(paths, "FAQs-render-opus-1");
    const script = () => JSON.parse(read(path.join(ws, "package.json"))).scripts["preview:design"];
    expect(script()).toMatch(/render --preview \. FAQs task\/preview$/);

    write(path.join(paths.code, "FAQs-render-opus-1"), {
      "package.json": '{"scripts":{"preview:design":"scrubbed"}}',
      "src/examples/FAQs.tsx": "the agent's page",
      "src/examples/faqs.css": ".x {}",
    });
    restoreAgentFiles(config, paths, key);
    expect(read(path.join(ws, "src/examples/FAQs.tsx"))).toBe("the agent's page");
    expect(read(path.join(ws, "src/examples/faqs.css"))).toBe(".x {}");
    expect(script()).toMatch(/render --preview/);
  });
});

describe("saveAgentFiles", () => {
  it("saves the page and the files the agent added or changed, without the local CLI path", () => {
    const paths = project();
    const key = parseRunId(config, "FAQs-render-opus-1");
    createWorkspace(config, paths, key);
    const ws = runDir(paths, "FAQs-render-opus-1");
    write(ws, { "src/examples/FAQs.tsx": "the agent's page", "src/examples/faqs.css": ".x {}" });
    write(paths.code, { "FAQs-render-opus-1/stale.txt": "from an earlier save" });
    const changed = { added: ["src/examples/faqs.css"], modified: ["package.json"], deleted: [] };
    expect(saveAgentFiles(config, paths, key, changed)).toEqual([
      "src/examples/FAQs.tsx",
      "src/examples/faqs.css",
      "package.json",
    ]);
    for (const dir of [paths.agentCode, paths.code]) {
      const out = path.join(dir, "FAQs-render-opus-1");
      expect(read(path.join(out, "src/examples/FAQs.tsx"))).toBe("the agent's page");
      expect(JSON.parse(read(path.join(out, "package.json"))).scripts["preview:design"]).toBe(
        "ds-fidelity render --preview . FAQs task/preview",
      );
      expect(existsSync(path.join(out, "stale.txt"))).toBe(false);
    }
  });

  it("refuses to save a file that names a folder on this machine", () => {
    const paths = project();
    const key = parseRunId(config, "FAQs-rules-opus-1");
    createWorkspace(config, paths, key);
    write(runDir(paths, "FAQs-rules-opus-1"), { "src/examples/FAQs.tsx": `// ${homedir()}/x` });
    const none = { added: [], modified: [], deleted: [] };
    expect(() => saveAgentFiles(config, paths, key, none)).toThrow(/path on this machine/);
  });
});
