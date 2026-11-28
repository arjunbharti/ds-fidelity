import { describe, expect, it } from "vitest";
import { claudeArgs } from "../src/agent/claude-args.js";
import { buildPrompt } from "../src/agent/prompt.js";
import { summarizeStream } from "../src/agent/stream.js";
import { loadBriefs } from "../src/study/briefs.js";
import { findSetup, loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";

const paths = studyPaths(DEFAULT_CONFIG);
const config = loadConfig(paths.configFile);
const briefs = loadBriefs(paths.briefs, config);

/** The prompts exactly as the study's original shell runner built them. */
function originalPrompt(t: string, setup: string, brief: string) {
  let prompt = `Implement this design in this codebase. Create src/examples/${t}.tsx exporting a named React component ${t} that recreates the UI section shown in task/${t}.png (a 1280px-wide desktop render of the design). App.tsx already imports and renders it. ${brief} When you are done, make sure 'npx tsc --noEmit -p .' reports no errors in your file (errors in other files already existed and can be ignored).`;
  if (setup === "render") {
    prompt = `${prompt} You can run 'npm run preview:design' to render your component in a headless browser at 1280px wide; it writes task/preview.png, which you can open and compare with task/${t}.png. Iterate until it matches the design.`;
  }
  if (setup === "sbmcp") {
    prompt = `${prompt} Component documentation for this design system is available through the storybook MCP tools.`;
  }
  return prompt;
}

describe("prompt", () => {
  it("is byte-identical to the study's prompt for every page and setup", () => {
    for (const page of config.pages) {
      for (const setup of config.setups) {
        const brief = briefs.get(page)!;
        expect(buildPrompt(config, setup, page, brief)).toBe(originalPrompt(page, setup.id, brief));
      }
    }
  });
});

describe("claudeArgs", () => {
  it("isolates the agent and allows only the setup's tools", () => {
    expect(claudeArgs(config, findSetup(config, "render"), "opus", "P")).toEqual([
      "-p",
      "P",
      "--model",
      "opus",
      "--setting-sources",
      "project,local",
      "--strict-mcp-config",
      "--permission-mode",
      "acceptEdits",
      "--allowedTools",
      "Bash(npx tsc:*)",
      "Bash(ls:*)",
      "Bash(npm run preview:design)",
      "--output-format",
      "stream-json",
      "--verbose",
      "--no-session-persistence",
    ]);
  });

  it("passes the Storybook MCP server only to its own setup", () => {
    const args = claudeArgs(config, findSetup(config, "sbmcp"), "sonnet", "P");
    const at = args.indexOf("--mcp-config");
    expect(JSON.parse(args[at + 1]!)).toEqual({
      mcpServers: { storybook: { type: "http", url: "http://127.0.0.1:6006/mcp" } },
    });
    expect(args).toContain("mcp__storybook");
    expect(claudeArgs(config, findSetup(config, "rules"), "sonnet", "P")).not.toContain(
      "--mcp-config",
    );
  });
});

describe("summarizeStream", () => {
  const event = (o: object) => JSON.stringify(o);
  const toolUse = (name: string, input: object) => ({ type: "tool_use", id: name, name, input });

  it("keeps the last result and counts tool calls the way the study's logs do", () => {
    const log = [
      event({ type: "system", subtype: "init" }),
      event({
        type: "assistant",
        message: {
          content: [
            toolUse("Read", { file_path: "task/FAQs.png" }),
            toolUse("Bash", { command: "npm run preview:design" }),
            { type: "text", text: "hi" },
          ],
        },
      }),
      "not json",
      event({
        type: "assistant",
        message: {
          content: [
            toolUse("Bash", { command: "cd ./runs/FAQs-render-opus-1 && npx tsc --noEmit -p ." }),
            toolUse("Read", { file_path: "src/AGENTS.md" }),
            toolUse("Bash", { command: "npm run preview:design" }),
          ],
        },
      }),
      event({ type: "result", is_error: false, num_turns: 9, total_cost_usd: 0.31 }),
      "",
    ].join("\n");
    expect(summarizeStream(log)).toEqual({
      result: { type: "result", is_error: false, num_turns: 9, total_cost_usd: 0.31 },
      toolCalls: {
        "Read:png": 1,
        "Bash:npm run preview:design": 2,
        "Bash:cd ./runs/FAQs-render-opus-1 && npx tsc ": 1,
        Read: 1,
      },
    });
  });

  it("reports a run without a result event as an error", () => {
    expect(summarizeStream("").result).toEqual({ is_error: true, subtype: "no_result" });
  });
});
