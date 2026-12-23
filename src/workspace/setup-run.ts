import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { CLI_PATH } from "../cli-path.js";
import type { ChangedFiles } from "../score/record.js";
import { componentFile } from "../sds.js";
import { findSetup, type StudyConfig } from "../study/config.js";
import { designImage, runDir, type StudyPaths } from "../study/paths.js";
import { runId, type RunKey } from "../study/runs.js";
import { cloneDirectory } from "./clone.js";

const RULES_FILE = "AGENTS.md";

/** Every AGENTS.md under src/, as workspace-relative paths in sorted order. */
function rulesFiles(workspace: string, dir = "src"): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(path.join(workspace, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...rulesFiles(workspace, rel));
    else if (entry.name === RULES_FILE) found.push(rel);
  }
  return found.sort();
}

/** SDS's own rules files, imported into Claude Code's project memory. */
function importRules(workspace: string) {
  const imports = rulesFiles(workspace).map((file) => `@${file}\n`);
  writeFileSync(path.join(workspace, "CLAUDE.md"), `# Project instructions\n${imports.join("")}`);
}

function removeRules(workspace: string) {
  for (const file of rulesFiles(workspace)) rmSync(path.join(workspace, file));
}

/** `npm run preview:design`: renders the agent's page to task/preview.png, screenshot only. */
function addSelfCheck(workspace: string, page: string) {
  const file = path.join(workspace, "package.json");
  const pkg = JSON.parse(readFileSync(file, "utf8")) as { scripts: Record<string, string> };
  pkg.scripts["preview:design"] = `node "${CLI_PATH}" render --preview . ${page} task/preview`;
  writeFileSync(file, JSON.stringify(pkg, null, 2));
}

/**
 * One isolated workspace per run: a clone of the design system without the page to build, with
 * the design image in task/ and the setup's rules and tools. Existing workspaces are kept.
 */
export function createWorkspace(config: StudyConfig, paths: StudyPaths, key: RunKey): boolean {
  const workspace = runDir(paths, runId(key));
  if (existsSync(workspace)) return false;
  mkdirSync(paths.runs, { recursive: true });
  cloneDirectory(paths.sds, workspace);
  rmSync(path.join(workspace, ".git"), { recursive: true, force: true });
  rmSync(path.join(workspace, "dist"), { recursive: true, force: true });
  rmSync(path.join(workspace, componentFile(key.page)), { force: true });
  mkdirSync(path.join(workspace, "task"));
  copyFileSync(designImage(paths, key.page), path.join(workspace, "task", `${key.page}.png`));
  const setup = findSetup(config, key.setup);
  if (setup.rulesFiles) importRules(workspace);
  else removeRules(workspace);
  if (setup.selfCheck) addSelfCheck(workspace, key.page);
  return true;
}

/**
 * Puts the files an agent wrote (results/code/<id>/) back into its workspace, so a published
 * run can be scored again. Self-check runs keep the package.json made here: the published one
 * has its local path removed.
 */
export function restoreAgentFiles(config: StudyConfig, paths: StudyPaths, key: RunKey) {
  const id = runId(key);
  const keepPackageJson = findSetup(config, key.setup).selfCheck;
  cpSync(path.join(paths.code, id), runDir(paths, id), {
    recursive: true,
    filter: (source) => !(keepPackageJson && path.basename(source) === "package.json"),
  });
}

/** The self-check script as published: the CLI by name, not by its path on this machine. */
const PUBLISHED_PREVIEW = (page: string) => `ds-fidelity render --preview . ${page} task/preview`;

/**
 * Saves the files an agent wrote — its page, and what it added or changed as its score records —
 * to <study>/runs/<id>/ (committed) and results/code/<id>/ (the archive), replacing what was
 * there. The self-check script in package.json is published without its local path. Returns the
 * files saved, relative to the workspace.
 */
export function saveAgentFiles(
  config: StudyConfig,
  paths: StudyPaths,
  key: RunKey,
  changed: ChangedFiles,
): string[] {
  const id = runId(key);
  const workspace = runDir(paths, id);
  const files = [componentFile(key.page), ...changed.added, ...changed.modified].filter((file) =>
    existsSync(path.join(workspace, file)),
  );
  const selfCheck = findSetup(config, key.setup).selfCheck;
  for (const dir of [paths.agentCode, paths.code]) {
    const out = path.join(dir, id);
    rmSync(out, { recursive: true, force: true });
    for (const file of files) {
      let text = readFileSync(path.join(workspace, file), "utf8");
      if (selfCheck && file === "package.json") {
        const pkg = JSON.parse(text) as { scripts: Record<string, string> };
        pkg.scripts["preview:design"] = PUBLISHED_PREVIEW(key.page);
        text = JSON.stringify(pkg, null, 2);
      }
      if (text.includes(homedir()) || text.includes(path.dirname(CLI_PATH))) {
        throw new Error(`${id}: ${file} contains a path on this machine; not saved`);
      }
      mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
      writeFileSync(path.join(out, file), text);
    }
  }
  return files;
}
