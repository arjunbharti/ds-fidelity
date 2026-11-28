import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { readRender } from "../src/render/types.js";
import { passes } from "../src/report/pass.js";
import { readScore } from "../src/score/record.js";
import { loadContent } from "../src/site-data/content.js";
import { issuesOf } from "../src/site-data/issues.js";
import { lookNotes } from "../src/site-data/look-notes.js";
import { copyStreamLogs } from "../src/site-data/logs.js";
import { runMarks } from "../src/site-data/marks.js";
import { siteRun } from "../src/site-data/runs.js";
import { loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";
import { parseRunId } from "../src/study/runs.js";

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

describe("event logs", () => {
  it("are copied into the site gzipped, for the runs that kept one", () => {
    const paths = studyPaths(DEFAULT_CONFIG, mkdtempSync(path.join(tmpdir(), "ds-fidelity-")));
    mkdirSync(paths.results);
    const published = gzipSync('{"type":"system"}\n');
    writeFileSync(path.join(paths.results, "a.stream.jsonl.gz"), published);
    writeFileSync(path.join(paths.results, "b.stream.jsonl"), '{"type":"result"}\n');
    const logsDir = path.join(paths.root, "logs");
    expect([...copyStreamLogs(paths, ["a", "b", "pilot"], logsDir)]).toEqual(["a", "b"]);
    expect(readdirSync(logsDir).sort()).toEqual(["a.stream.jsonl.gz", "b.stream.jsonl.gz"]);
    expect(readFileSync(path.join(logsDir, "a.stream.jsonl.gz"))).toEqual(published);
    const b = gunzipSync(readFileSync(path.join(logsDir, "b.stream.jsonl.gz"))).toString();
    expect(b).toBe('{"type":"result"}\n');
  });

  it("are linked relative to the site, and not at all for runs without one", () => {
    const config = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);
    const content = loadContent("site/content.json");
    const score = readScore("test/fixtures/scores/FAQs-rules-opus-3.score.json");
    const run = {
      key: parseRunId(config, score.id),
      id: score.id,
      score,
      pass: passes(score, config.passThreshold),
      builds: true,
      hygiene: true,
      fidelity: 1,
      stream: null,
    };
    expect(siteRun(config, content, run, true).logUrl).toBe(
      "logs/FAQs-rules-opus-3.stream.jsonl.gz",
    );
    expect(siteRun(config, content, run, false).logUrl).toBeNull();
  });
});
