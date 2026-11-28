import { UsageError, parseCommandArgs, type Command } from "../command.js";
import { previewPage, renderPage } from "../render/render.js";

export const renderCommand: Command = {
  name: "render",
  summary: "Build one page of a workspace, screenshot it at 1280px, record its layout and run axe",
  usage: "render <workspace> <page> <out-prefix> [--preview]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, { preview: { type: "boolean" } });
    const [workspace, page, outPrefix] = positionals;
    if (positionals.length !== 3 || !workspace || !page || !outPrefix) {
      throw new UsageError("expected <workspace> <page> <out-prefix>");
    }
    if (values.preview) return (await previewPage(workspace, page, outPrefix)) ? 0 : 1;
    await renderPage(workspace, page, outPrefix);
  },
};
