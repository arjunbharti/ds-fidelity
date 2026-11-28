import { existsSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { displayPath } from "../study/paths.js";
import { runId } from "../study/runs.js";
import { createWorkspace, restoreAgentFiles } from "../workspace/setup-run.js";
import { CONFIG_OPTION, loadStudy, selectRuns } from "./shared.js";

export const setupCommand: Command = {
  name: "setup",
  summary: "Create one isolated workspace per run (--restore: put the published agent files back)",
  usage: "setup [run-id...] [--restore] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      restore: { type: "boolean" },
    });
    const { config, paths } = loadStudy(values.config);
    if (!existsSync(paths.sds)) {
      console.error(
        `No checkout at ${displayPath(paths, paths.sds)}. Run \`ds-fidelity fetch\` first.`,
      );
      return 1;
    }
    for (const key of selectRuns(config, positionals)) {
      const id = runId(key);
      if (values.restore && !existsSync(path.join(paths.code, id))) continue;
      if (createWorkspace(config, paths, key)) console.log(`created ${id}`);
      if (values.restore) {
        restoreAgentFiles(config, paths, key);
        console.log(`restored ${id}`);
      }
    }
  },
};
