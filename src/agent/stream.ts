import { isObject, type JsonObject } from "../json.js";

export interface StreamSummary {
  /** the final `result` event, or a stand-in error when the stream has none */
  result: JsonObject;
  /** tool calls by name; Bash calls by their first 40 characters, screenshot reads as Read:png */
  toolCalls: Record<string, number>;
}

const NO_RESULT = { is_error: true, subtype: "no_result" };

// Array.from counts code points, so an emoji in a command is not cut in half
const first40 = (text: string) => Array.from(text).slice(0, 40).join("");

function toolName(use: JsonObject): string {
  const name = String(use.name);
  const input = isObject(use.input) ? use.input : {};
  if (name === "Bash") return `Bash:${first40(String(input.command ?? ""))}`;
  if (name === "Read" && String(input.file_path ?? "").endsWith(".png")) return "Read:png";
  return name;
}

/** Reads a `claude -p --output-format stream-json` log; unparseable lines are skipped. */
export function summarizeStream(log: string): StreamSummary {
  let result: JsonObject = NO_RESULT;
  const toolCalls = new Map<string, number>();
  for (const line of log.split("\n")) {
    let event: unknown;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (!isObject(event)) continue;
    if (event.type === "result") result = event;
    if (event.type !== "assistant" || !isObject(event.message)) continue;
    const content = Array.isArray(event.message.content) ? event.message.content : [];
    for (const block of content) {
      if (!isObject(block) || block.type !== "tool_use") continue;
      const name = toolName(block);
      toolCalls.set(name, (toolCalls.get(name) ?? 0) + 1);
    }
  }
  return { result, toolCalls: Object.fromEntries(toolCalls) };
}
