import type { Setup, StudyConfig } from "../study/config.js";

/**
 * Headless Claude Code, isolated from the user's own setup: only project settings, no MCP servers
 * but the setup's own, edits allowed only through the permission mode, and a short allowlist of
 * shell commands. The full event stream goes to stdout.
 */
export function claudeArgs(config: StudyConfig, setup: Setup, model: string, prompt: string) {
  const mcp = setup.mcpServers
    ? ["--mcp-config", JSON.stringify({ mcpServers: setup.mcpServers })]
    : [];
  return [
    "-p",
    prompt,
    "--model",
    model,
    "--setting-sources",
    "project,local",
    "--strict-mcp-config",
    ...mcp,
    "--permission-mode",
    "acceptEdits",
    "--allowedTools",
    ...config.allowedTools,
    ...setup.allowedTools,
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
  ];
}
