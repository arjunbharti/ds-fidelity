import { UsageError, type Command } from "./command.js";
import { collectCommand } from "./commands/collect.js";
import { dataCommand } from "./commands/data.js";
import { designCommand } from "./commands/design.js";
import { fetchCommand } from "./commands/fetch.js";
import { packCommand } from "./commands/pack.js";
import { renderCommand } from "./commands/render.js";
import { reportCommand } from "./commands/report.js";
import { runCommand } from "./commands/run.js";
import { scoreCommand } from "./commands/score.js";
import { setupCommand } from "./commands/setup.js";
import { siteDataCommand } from "./commands/site-data.js";
import { widthsCommand } from "./commands/widths.js";

const COMMANDS: Command[] = [
  fetchCommand,
  designCommand,
  setupCommand,
  runCommand,
  scoreCommand,
  collectCommand,
  widthsCommand,
  reportCommand,
  dataCommand,
  packCommand,
  siteDataCommand,
  renderCommand,
];

function help() {
  const width = Math.max(...COMMANDS.map((c) => c.name.length), 0);
  const lines = COMMANDS.map((c) => `  ${c.name.padEnd(width)}  ${c.summary}`);
  return ["Usage: ds-fidelity <command> [options]", "", "Commands:", ...lines].join("\n");
}

export async function main(argv: string[]): Promise<number> {
  const [name, ...args] = argv;
  if (name === undefined || name === "--help" || name === "-h") {
    console.log(help());
    return 0;
  }
  const command = COMMANDS.find((c) => c.name === name);
  if (!command) {
    console.error(`Unknown command: ${name}\n\n${help()}`);
    return 2;
  }
  if (args.includes("--help") || args.includes("-h")) {
    console.log(`Usage: ds-fidelity ${command.usage}\n\n${command.summary}`);
    return 0;
  }
  try {
    return (await command.run(args)) ?? 0;
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    console.error(`${error.message}\nUsage: ds-fidelity ${command.usage}`);
    return 2;
  }
}
