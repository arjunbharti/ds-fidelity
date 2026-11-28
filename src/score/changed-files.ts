import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { HARNESS_FILES, HARNESS_OUT_DIR } from "../render/harness-files.js";
import type { ChangedFiles } from "./record.js";

/** Directory names skipped at any depth: installs, build output and the task inputs. */
const SKIPPED_DIRS = new Set(["node_modules", "dist", HARNESS_OUT_DIR, ".git", "task"]);
/** Written by the harness, not the agent. */
const NOT_THE_AGENTS = new Set([...HARNESS_FILES, "CLAUDE.md"]);

function listFiles(dir: string, base = dir, out: string[] = []): string[] {
  // sorted so the lists come out the same on every filesystem
  for (const name of readdirSync(dir).sort()) {
    if (SKIPPED_DIRS.has(name)) continue;
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) listFiles(file, base, out);
    else out.push(path.relative(base, file));
  }
  return out;
}

/**
 * What the agent added, modified or deleted besides its own page, compared with a pristine copy
 * of the design system. Removed AGENTS.md files are part of the no-rules setup, not deletions.
 */
export function changedFiles(reference: string, workspace: string, target: string): ChangedFiles {
  const referenceFiles = new Set(listFiles(reference));
  const workspaceFiles = new Set(listFiles(workspace));
  const changed: ChangedFiles = { added: [], modified: [], deleted: [] };
  for (const file of workspaceFiles) {
    if (file === target || NOT_THE_AGENTS.has(file)) continue;
    if (!referenceFiles.has(file)) changed.added.push(file);
    else if (
      !readFileSync(path.join(reference, file)).equals(readFileSync(path.join(workspace, file)))
    ) {
      changed.modified.push(file);
    }
  }
  for (const file of referenceFiles) {
    const expected = file === target || file.endsWith("AGENTS.md") || NOT_THE_AGENTS.has(file);
    if (!workspaceFiles.has(file) && !expected) changed.deleted.push(file);
  }
  return changed;
}
