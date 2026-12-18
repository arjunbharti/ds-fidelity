import { UsageError, parseCommandArgs, type Command } from "../command.js";
import { measureWidths, previewPage, renderPage } from "../render/render.js";
import { parseWidths } from "./widths.js";

export const renderCommand: Command = {
  name: "render",
  summary: "Build one page of a workspace, screenshot it at 1280px, record its layout and run axe",
  usage: "render <workspace> <page> <out-prefix> [--preview | --widths <px,px,...>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      preview: { type: "boolean" },
      widths: { type: "string" },
    });
    const [workspace, page, outPrefix] = positionals;
    if (positionals.length !== 3 || !workspace || !page || !outPrefix) {
      throw new UsageError("expected <workspace> <page> <out-prefix>");
    }
    if (values.preview) return (await previewPage(workspace, page, outPrefix)) ? 0 : 1;
    if (values.widths !== undefined) {
      const result = await measureWidths(workspace, page, outPrefix, parseWidths(values.widths));
      return result.build ? 0 : 1;
    }
    await renderPage(workspace, page, outPrefix);
  },
};
