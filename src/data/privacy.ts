import { gunzipSync } from "node:zlib";
import type { TarEntry } from "./tar.js";

/**
 * Things that must never be published from a run's files: absolute home paths, and the account
 * events and fields Claude Code writes into its logs.
 */
const ALWAYS_PRIVATE = [
  /\/Users\/[^/\s"']+/,
  /\/home\/[^/\s"']+/,
  /credential_expires/,
  /rate_limit_event/,
];

const BINARY = /\.(png|webp|jpe?g)$/;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One line per leak found: the file, and what matched. */
export function privacyLeaks(entries: TarEntry[], personal: string[] = []): string[] {
  const patterns = [
    ...ALWAYS_PRIVATE,
    ...personal.filter(Boolean).map((s) => new RegExp(escape(s))),
  ];
  const leaks: string[] = [];
  for (const { path, data } of entries) {
    if (BINARY.test(path)) continue;
    const text = (path.endsWith(".gz") ? gunzipSync(data) : data).toString("utf8");
    for (const pattern of patterns) {
      const match = pattern.exec(text);
      if (match) leaks.push(`${path}: ${match[0]}`);
    }
  }
  return leaks;
}
