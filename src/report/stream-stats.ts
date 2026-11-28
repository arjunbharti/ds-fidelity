import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { isObject } from "../json.js";
import { resultFile, type StudyPaths } from "../study/paths.js";

/** Tool use that actually happened, from a run's full event stream. */
export interface StreamStats {
  previewOk: number;
  previewFailed: number;
  pngReads: number;
  mcpOk: number;
}

/** A tool call counts as succeeded only if its result came back without an error. */
export function streamStats(log: string): StreamStats {
  const uses = new Map<string, { name: string; input: string }>();
  const failed = new Map<string, boolean>();
  for (const line of log.split("\n")) {
    let event: unknown;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    const message = isObject(event) ? event.message : undefined;
    const content = isObject(message) && Array.isArray(message.content) ? message.content : [];
    for (const block of content) {
      if (!isObject(block)) continue;
      if (block.type === "tool_use") {
        const input = JSON.stringify("input" in block ? block.input : {});
        uses.set(String(block.id), { name: String(block.name), input });
      }
      if (block.type === "tool_result") failed.set(String(block.tool_use_id), !!block.is_error);
    }
  }
  const stats: StreamStats = { previewOk: 0, previewFailed: 0, pngReads: 0, mcpOk: 0 };
  for (const [id, { name, input }] of uses) {
    const ok = failed.get(id) === false;
    if (name === "Bash" && input.includes("preview:design")) {
      if (ok) stats.previewOk++;
      else stats.previewFailed++;
    }
    if (name === "Read" && input.includes(".png") && ok) stats.pngReads++;
    if (name.startsWith("mcp__") && ok) stats.mcpOk++;
  }
  return stats;
}

/** From results/<id>.stream.jsonl, or the gzipped copy the published data ships. */
export function readStreamStats(paths: StudyPaths, id: string): StreamStats | null {
  const plain = resultFile(paths, id, ".stream.jsonl");
  if (existsSync(plain)) return streamStats(readFileSync(plain, "utf8"));
  const gzipped = `${plain}.gz`;
  if (existsSync(gzipped)) return streamStats(gunzipSync(readFileSync(gzipped)).toString("utf8"));
  return null;
}
