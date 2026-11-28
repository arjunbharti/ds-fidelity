import { parseCommandArgs, type Command } from "../command.js";
import { buildSiteData } from "../site-data/build.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

export const siteDataCommand: Command = {
  name: "site-data",
  summary: "Build the results site's data (runs, facts, image sizes, difference marks)",
  usage: "site-data [--content <file>] [--out <dir>] [--config <file>]",
  async run(args) {
    const { values } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      content: { type: "string", default: "site/content.json" },
      out: { type: "string", default: "site/public/data" },
    });
    const { config, paths } = loadStudy(values.config);
    const { runs, pooled } = buildSiteData(config, paths, values.content, values.out);
    const passes = Object.entries(pooled).map(([setup, p]) => `${setup} ${JSON.stringify(p)}`);
    console.log(`Wrote ${runs} runs to ${values.out}; pooled passes: ${passes.join(", ")}`);
  },
};
