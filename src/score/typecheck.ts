import { execQuietly } from "../exec.js";
import type { TypeErrors } from "./record.js";

const TIMEOUT_MS = 240_000;
const ERROR_LINE = /^(src|scripts)\/.*error TS/;

/** Runs the workspace's own `tsc`. Errors outside the agent's file already existed in SDS. */
export async function typeErrors(workspace: string, target: string): Promise<TypeErrors> {
  const { ok, stdout } = await execQuietly("npx", ["tsc", "--noEmit", "-p", "."], {
    cwd: workspace,
    timeoutMs: TIMEOUT_MS,
  });
  const lines = ok ? [] : stdout.split("\n").filter((line) => ERROR_LINE.test(line));
  const inTarget = lines.filter((line) => line.startsWith(target));
  return { total: lines.length, inTarget: inTarget.length, targetLines: inTarget.slice(0, 5) };
}
