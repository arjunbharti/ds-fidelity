import { execFileSync } from "node:child_process";
import { cpSync } from "node:fs";

/**
 * Copies a whole checkout, node_modules included. On macOS this is an APFS clone (`cp -c`), which
 * takes no extra disk space; Node's own copy cannot clone directories, so it is only the fallback.
 */
export function cloneDirectory(source: string, target: string) {
  if (process.platform === "darwin") {
    try {
      execFileSync("cp", ["-cR", source, target], { stdio: "pipe" });
      return;
    } catch {
      // not on APFS: fall through to a plain copy
    }
  }
  cpSync(source, target, { recursive: true, verbatimSymlinks: true });
}
