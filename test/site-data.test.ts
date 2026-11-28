import { describe, expect, it } from "vitest";
import { readRender } from "../src/render/types.js";
import { readScore } from "../src/score/record.js";
import { issuesOf } from "../src/site-data/issues.js";
import { lookNotes } from "../src/site-data/look-notes.js";
import { runMarks } from "../src/site-data/marks.js";

describe("lookNotes", () => {
  it("groups the scorer's notes into readable lines with up to three examples", () => {
    expect(
      lookNotes([
        "x off -530px: Monthly",
        "x off -530px: Yearly",
        "type 24px/600->20px/600: Pricing",
        "type 16px/400->16px/400: Beginner",
        "missing: Product Details",
      ]),
    ).toEqual([
      { text: "Text shifted 530px left", examples: ["Monthly", "Yearly"], count: 2 },
      { text: "Type differs: 24px/600 → 20px/600", examples: ["Pricing"], count: 1 },
      { text: "Text colour differs", examples: ["Beginner"], count: 1 },
      { text: "Text missing from the page", examples: ["Product Details"], count: 1 },
    ]);
  });
});

describe("issuesOf", () => {
  const passing = readScore("test/fixtures/scores/FAQs-rules-opus-3.score.json");

  it("lists nothing for a passing run", () => {
    expect(issuesOf(passing, 1, 0.9)).toEqual([]);
  });

  it("explains failures in the order the pass rule checks them", () => {
    if (!passing.fileExists) throw new Error("fixture must be a full score");
    const failing = {
      ...passing,
      styleProps: 2,
      hardcoded: 1,
      hardcodedSamples: ["800px"],
      newCssFiles: 1,
      axeTotal: 1,
      axeIds: ["color-contrast"],
    };
    expect(issuesOf(failing, 0.875, 0.9)).toEqual([
      { kind: "code", text: "2 inline styles" },
      { kind: "code", text: "1 hard-coded value (`800px`)" },
      { kind: "code", text: "Wrote 1 new CSS file" },
      { kind: "look", text: "Doesn't match the design closely enough (0.88, needs 0.90)" },
      { kind: "a11y", text: "1 new accessibility problem (color-contrast)" },
    ]);
  });
});

describe("runMarks", () => {
  it("marks only the texts that missed a check, and counts the rest", () => {
    const ref = readRender("study/sds/pages/FAQs.render.json").layout!;
    const run = readRender("test/fixtures/renders/FAQs-bare-opus-1.render.json").layout!;
    const { marks, counts } = runMarks(ref, run);
    expect(counts).toEqual({ text: 7, x: 2, y: 5, type: 7 });
    expect(marks.refTexts).toBe(7);
    expect(marks.texts.map((t) => t.miss)).toEqual([["x"], ["x"], ["x"], ["x", "y"], ["x", "y"]]);
  });

  it("has nothing to mark when the run never rendered", () => {
    const ref = readRender("study/sds/pages/FAQs.render.json").layout!;
    expect(runMarks(ref, undefined).marks).toEqual({ texts: [], docHeight: null, refTexts: 7 });
  });
});
