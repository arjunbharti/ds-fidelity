import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import { readRender, type Layout, type TextBox } from "../src/render/types.js";
import { fidelity, matchTexts, multisetF1 } from "../src/score/fidelity.js";
import { pixelDiff } from "../src/score/pixel-diff.js";

const text = (t: string, x: number, y: number, more: Partial<TextBox> = {}): TextBox => ({
  t,
  x,
  y,
  w: 200,
  h: 24,
  fs: "16px",
  fw: "400",
  c: "rgb(30, 30, 30)",
  ...more,
});

const reference: Layout = {
  texts: [
    text("Frequently Asked Questions", 478, 64, { fs: "24px", fw: "600" }),
    text("What is Simple Design System (SDS)?", 256, 187),
    text("How do I install SDS in my project?", 256, 271),
    text("Yes", 256, 355),
  ],
  classes: ["section-variant-neutral", "flex-direction-column", "button-variant-primary"],
  images: [],
  docHeight: 800,
};

const withTexts = (texts: TextBox[]): Layout => ({ ...reference, texts });
const edit = (i: number, change: Partial<TextBox>) =>
  withTexts(reference.texts.map((t, j) => (j === i ? { ...t, ...change } : t)));

describe("fidelity", () => {
  it("scores an identical layout 1 on every check", () => {
    const f = fidelity(reference, reference);
    expect(f).toMatchObject({
      textRecall: 1,
      xAligned: 1,
      yAligned: 1,
      typography: 1,
      componentVariants: 1,
      score: 1,
      notes: [],
    });
  });

  it("lowers x alignment when a text is shifted beyond 16px, not within it", () => {
    expect(fidelity(reference, edit(1, { x: 256 + 16 })).xAligned).toBe(1);
    const shifted = fidelity(reference, edit(1, { x: 256 - 268 }));
    expect(shifted.xAligned).toBe(0.75);
    expect(shifted.score).toBe(0.95);
    expect(shifted.notes).toEqual(["x off -268px: What is Simple Design System ("]);
  });

  it("accepts a centred text whose left edge moved, if its centre did not", () => {
    expect(fidelity(reference, edit(0, { x: 478 - 50, w: 200 + 100 })).xAligned).toBe(1);
  });

  it("lowers the text score when a text is missing, and every other check with it", () => {
    const f = fidelity(reference, withTexts(reference.texts.slice(1)));
    expect(f).toMatchObject({ textRecall: 0.75, xAligned: 0.75, yAligned: 0.75, typography: 0.75 });
    expect(f.notes).toEqual(["missing: Frequently Asked Questions"]);
  });

  it("lowers typography when size, weight or colour changes", () => {
    const smaller = fidelity(reference, edit(0, { fs: "20px" }));
    expect(smaller.typography).toBe(0.75);
    expect(smaller.notes).toEqual(["type 24px/600->20px/600: Frequently Asked Questions"]);
    expect(fidelity(reference, edit(0, { c: "rgb(0, 0, 0)" })).typography).toBe(0.75);
  });

  it("matches long texts as substrings, short ones only exactly", () => {
    const matches = matchTexts(reference.texts, [
      text("Frequently Asked Questions (FAQ)", 478, 64, { fs: "24px", fw: "600" }),
      text("Yes.", 256, 355),
    ]);
    expect(matches.map((m) => m.run?.t ?? null)).toEqual([
      "Frequently Asked Questions (FAQ)",
      null,
      null,
      null,
    ]);
  });

  it("uses each run text once", () => {
    const twice = [reference.texts[1]!, reference.texts[1]!];
    const matches = matchTexts(twice, [reference.texts[1]!]);
    expect(matches.map((m) => m.run !== null)).toEqual([true, false]);
  });

  it("compares look-defining variants as multisets and ignores layout classes in the score", () => {
    const run = { ...reference, classes: ["section-variant-brand", "flex-direction-row"] };
    const f = fidelity(reference, run);
    expect(f.componentVariants).toBe(0);
    expect(f.layoutVariants).toBe(0);
    expect(f.score).toBe(0.8);
    expect(multisetF1(["a", "a", "b"], ["a", "b", "b"])).toEqual({
      precision: 0.667,
      recall: 0.667,
      f1: 0.667,
    });
  });

  it("reproduces the stored scores of real runs from their render files", () => {
    const pairs = [
      ["FAQs", "FAQs-bare-opus-1", 0.8],
      ["PricingGrid", "PricingGrid-rules-sonnet-1", 0.627],
    ] as const;
    for (const [page, run, score] of pairs) {
      const ref = readRender(`study/sds/pages/${page}.render.json`).layout!;
      const f = fidelity(ref, readRender(`test/fixtures/renders/${run}.render.json`).layout!);
      expect(f.score).toBe(score);
    }
    const faqs = fidelity(
      readRender("study/sds/pages/FAQs.render.json").layout!,
      readRender("test/fixtures/renders/FAQs-bare-opus-1.render.json").layout!,
    );
    expect(faqs).toEqual({
      textRecall: 1,
      xAligned: 0.286,
      yAligned: 0.714,
      typography: 1,
      layoutVariants: 0.93,
      componentVariants: 1,
      images: { ref: 5, run: 5 },
      score: 0.8,
      notes: [
        "x off 268px: What is Simple Design System (",
        "x off 268px: How do I install SDS in my pro",
        "x off 268px: Does SDS support dark mode?",
        "x off 268px: Can I customize the design tok",
        "x off 268px: Where can I find component doc",
      ],
    });
  });
});

describe("pixelDiff", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
  const png = (name: string, width: number, height: number, dark: [number, number][] = []) => {
    const image = new PNG({ width, height });
    image.data.fill(255);
    for (const [x, y] of dark) image.data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    const file = path.join(dir, `${name}.png`);
    writeFileSync(file, PNG.sync.write(image));
    return file;
  };

  it("reports the share of mismatched pixels, padding the shorter page with white", () => {
    const ref = png("ref", 10, 10);
    expect(pixelDiff(ref, png("same", 10, 10))).toEqual({
      mismatchPct: 0,
      heightRef: 10,
      heightRun: 10,
    });
    expect(pixelDiff(ref, png("one", 10, 10, [[3, 3]]))?.mismatchPct).toBe(1);
    expect(pixelDiff(png("short", 10, 5, [[0, 0]]), ref)).toEqual({
      mismatchPct: 1,
      heightRef: 5,
      heightRun: 10,
    });
  });

  it("is null when a screenshot is missing", () => {
    expect(pixelDiff(path.join(dir, "nope.png"), path.join(dir, "ref.png"))).toBeNull();
  });
});
