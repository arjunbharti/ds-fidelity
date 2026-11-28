import { execFile } from "node:child_process";

export interface ExecResult {
  ok: boolean;
  stdout: string;
}

/** Runs a command to completion; a non-zero exit, timeout or kill is reported, never thrown. */
export function execQuietly(
  command: string,
  args: string[],
  options: { cwd?: string; timeoutMs: number },
): Promise<ExecResult> {
  return new Promise((resolve) => {
    execFile(command, args, { cwd: options.cwd, timeout: options.timeoutMs }, (error, stdout) =>
      resolve({ ok: !error, stdout: String(stdout ?? "") }),
    );
  });
}
