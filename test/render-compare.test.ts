import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderDifferences } from "../src/render/compare.js";
import { readRender } from "../src/render/types.js";

const stored = readRender(path.resolve("study/sds/pages/FAQs.render.json"));

describe("renderDifferences", () => {
  it("ignores where the files were written", () => {
    const moved = { ...stored, repo: "./work/reference", screenshot: "./work/FAQs.png" };
    expect(renderDifferences(stored, moved)).toEqual([]);
  });

  it("ignores react-aria's random ID prefixes in axe selectors", () => {
    const pd = readRender(path.resolve("study/sds/pages/ProductDetails.render.json"));
    const reloaded = JSON.parse(JSON.stringify(pd).replace(/react-aria\d+-/g, "react-aria123-"));
    expect(JSON.stringify(reloaded)).not.toBe(JSON.stringify(pd));
    expect(renderDifferences(pd, reloaded)).toEqual([]);
  });

  it("names each changed value by its path", () => {
    const layout = structuredClone(stored.layout!);
    layout.texts[0]!.x += 1;
    layout.classes.pop();
    expect(renderDifferences(stored, { ...stored, layout })).toEqual([
      `layout.texts[0].x: ${stored.layout!.texts[0]!.x} -> ${layout.texts[0]!.x}`,
      `layout.classes: ${stored.layout!.classes.length} items -> ${layout.classes.length} items`,
    ]);
  });
});
