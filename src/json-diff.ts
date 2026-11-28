import { isObject } from "./json.js";

/** Paths where two JSON values differ, e.g. `layout.texts[3].x: 478 -> 479`. */
export function jsonDifferences(a: unknown, b: unknown, at = "", out: string[] = []): string[] {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`${at}: ${a.length} items -> ${b.length} items`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      jsonDifferences(a[i], b[i], `${at}[${i}]`, out);
    }
  } else if (isObject(a) && isObject(b)) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      jsonDifferences(a[key], b[key], at ? `${at}.${key}` : key, out);
    }
  } else if (a !== b) {
    out.push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  }
  return out;
}
