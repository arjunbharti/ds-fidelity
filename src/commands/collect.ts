import { existsSync } from "node:fs";
import { parseCommandArgs, type Command } from "../command.js";
import { readScore } from "../score/record.js";
import { displayPath, resultFile, runDir } from "../study/paths.js";
import { runId } from "../study/runs.js";
import { saveAgentFiles } from "../workspace/setup-run.js";
import { CONFIG_OPTION, loadStudy, selectRuns } from "./shared.js";

export const collectCommand: Command = {
  name: "collect",
  summary: "Save the files each scored run's agent wrote, for publishing and for setup --restore",
  usage: "collect [run-id...] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, CONFIG_OPTION);
    const { config, paths } = loadStudy(values.config);
    let saved = 0;
    for (const key of selectRuns(config, positionals)) {
      const id = runId(key);
      const scoreFile = resultFile(paths, id, ".score.json");
      if (!existsSync(scoreFile) || !existsSync(runDir(paths, id))) continue;
      const score = readScore(scoreFile);
      if (!score.fileExists) continue;
      saveAgentFiles(config, paths, key, score.changed);
      saved++;
    }
    console.log(
      `Saved the agent's files for ${saved} runs to ${displayPath(paths, paths.agentCode)} and ${displayPath(paths, paths.code)}.`,
    );
  },
};
