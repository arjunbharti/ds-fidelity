import { parseCommandArgs, type Command } from "../command.js";
import { buildSiteData } from "../site-data/build.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

export const siteDataCommand: Command = {
  name: "site-data",
  summary: "Build the results site's data (runs, facts, image sizes, difference marks, logs)",
  usage: "site-data [--content <file>] [--out <dir>] [--logs <dir>] [--config <file>]",
  async run(args) {
    const { values } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      content: { type: "string", default: "site/content.json" },
      out: { type: "string", default: "site/public/data" },
      logs: { type: "string", default: "site/public/logs" },
    });
    const { config, paths } = loadStudy(values.config);
    const { runs, logs, pooled } = buildSiteData(
      config,
      paths,
      values.content,
      values.out,
      values.logs,
    );
    const passes = Object.entries(pooled).map(([setup, p]) => `${setup} ${JSON.stringify(p)}`);
    console.log(
      `Wrote ${runs} runs (${logs} with logs) to ${values.out}; pooled passes: ${passes.join(", ")}`,
    );
  },
};
