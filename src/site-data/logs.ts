import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { findStreamLog } from "../report/stream-stats.js";
import type { StudyPaths } from "../study/paths.js";

/**
 * Copies each run's event log into the site, gzipped, as <id>.stream.jsonl.gz, so the site
 * serves the logs it links to. Returns the runs that have one (the pilot runs have none).
 */
export function copyStreamLogs(paths: StudyPaths, ids: string[], logsDir: string): Set<string> {
  mkdirSync(logsDir, { recursive: true });
  const copied = new Set<string>();
  for (const id of ids) {
    const log = findStreamLog(paths, id);
    if (!log) continue;
    const data = readFileSync(log.file);
    writeFileSync(path.join(logsDir, `${id}.stream.jsonl.gz`), log.gzipped ? data : gzipSync(data));
    copied.add(id);
  }
  return copied;
}
