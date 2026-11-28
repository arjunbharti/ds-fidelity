import { fileURLToPath } from "node:url";

/** The built CLI entry point, for child processes and the self-check script in run workspaces. */
export const CLI_PATH = fileURLToPath(new URL("./cli.js", import.meta.url));
