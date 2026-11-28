import { ShapeError, asObject, asString, readJson } from "../json.js";
import type { StudyConfig } from "./config.js";

/** The design notes given to the agent with each page's screenshot, keyed by page. */
export function loadBriefs(file: string, config: StudyConfig): Map<string, string> {
  const raw = asObject(readJson(file), "briefs");
  const briefs = new Map<string, string>();
  for (const page of config.pages) {
    if (!(page in raw)) throw new ShapeError(`briefs: no design notes for page "${page}"`);
    briefs.set(page, asString(raw[page], `briefs.${page}`));
  }
  return briefs;
}
