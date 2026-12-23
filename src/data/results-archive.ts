import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import type { StudyConfig } from "../study/config.js";
import { allRuns, runId } from "../study/runs.js";
import { readTar, writeTar, type TarEntry } from "./tar.js";

/** Everything in the archive lives under this folder, which `data` restores in place. */
export const ARCHIVE_ROOT = "results";

/** The files every published run must have. */
const RUN_FILES = [".score.json", ".render.json", ".png", ".claude.json", ".meta.json"];

function listFiles(dir: string, base = dir): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const file = path.join(dir, name);
      return statSync(file).isDirectory() ? listFiles(file, base) : [path.relative(base, file)];
    })
    .filter((file) => path.basename(file) !== ".DS_Store");
}

/**
 * A study's results: the files at the top of its folder and the agents' code under code/. Other
 * folders are left out, such as a later study's results/<output>/.
 */
export function collectResults(resultsDir: string): TarEntry[] {
  const ownFiles = (file: string) => !file.includes(path.sep) || file.startsWith(`code${path.sep}`);
  return listFiles(resultsDir)
    .filter(ownFiles)
    .map((file) => ({
      path: `${ARCHIVE_ROOT}/${file.split(path.sep).join("/")}`,
      data: readFileSync(path.join(resultsDir, file)),
    }));
}

/** What a complete release is missing: per-run files, agent code and the summary. */
export function missingFiles(config: StudyConfig, entries: TarEntry[]): string[] {
  const paths = new Set(entries.map((e) => e.path));
  const codeDirs = new Set(
    entries.flatMap((e) => /^results\/code\/([^/]+)\//.exec(e.path)?.slice(1, 2) ?? []),
  );
  const missing: string[] = [];
  for (const id of allRuns(config).map(runId)) {
    for (const suffix of RUN_FILES) {
      if (!paths.has(`${ARCHIVE_ROOT}/${id}${suffix}`)) missing.push(`${id}${suffix}`);
    }
    if (!codeDirs.has(id)) missing.push(`code/${id}/`);
  }
  for (const file of ["summary.md", "summary.json"]) {
    if (!paths.has(`${ARCHIVE_ROOT}/${file}`)) missing.push(file);
  }
  return missing;
}

export const packArchive = (entries: TarEntry[]) => gzipSync(writeTar(entries), { level: 9 });

/** Only relative paths inside results/: an archive cannot write anywhere else. */
function checkEntryPath(entryPath: string) {
  const parts = entryPath.split("/");
  const safe =
    parts[0] === ARCHIVE_ROOT &&
    parts.length > 1 &&
    !parts.some((part) => part === ".." || part === "") &&
    !path.isAbsolute(entryPath);
  if (!safe) throw new Error(`refusing to extract ${JSON.stringify(entryPath)}`);
}

export function readArchive(file: string): TarEntry[] {
  const entries = readTar(gunzipSync(readFileSync(file)));
  entries.forEach((e) => checkEntryPath(e.path));
  return entries;
}

export function extractArchive(entries: TarEntry[], root: string) {
  for (const entry of entries) {
    const target = path.join(root, ...entry.path.split("/"));
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, entry.data);
  }
}

export const hasResults = (dir: string) => existsSync(dir) && readdirSync(dir).length > 0;
