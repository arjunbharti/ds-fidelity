import { jsonDifferences } from "../json-diff.js";
import type { RenderResult } from "./types.js";

/** react-aria prefixes its element IDs with a random number per page load. */
const RANDOM_ARIA_ID = /react-aria\d+-/g;

/**
 * How a fresh render differs from a stored one. Left out: the recorded paths (where the files
 * were written, not what was rendered), react-aria's random ID prefixes in axe's selectors, and
 * rootHtmlLength, which counts those random digits too. No score uses any of them.
 */
export function renderDifferences(stored: RenderResult, fresh: RenderResult): string[] {
  const comparable = (render: RenderResult): unknown => {
    const { repo: _repo, screenshot: _screenshot, rootHtmlLength: _length, ...rest } = render;
    return JSON.parse(JSON.stringify(rest).replace(RANDOM_ARIA_ID, "react-aria-"));
  };
  return jsonDifferences(comparable(stored), comparable(fresh));
}
