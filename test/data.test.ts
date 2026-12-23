import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { privacyLeaks } from "../src/data/privacy.js";
import { collectResults, packArchive, readArchive } from "../src/data/results-archive.js";
import { readTar, writeTar, type TarEntry } from "../src/data/tar.js";

const entry = (p: string, text: string): TarEntry => ({ path: p, data: Buffer.from(text) });

describe("tar", () => {
  it("round-trips files, sorted, including paths longer than 100 bytes", () => {
    const long = `results/code/${"ProductDetails-render-opus-3/".repeat(4)}src/examples/Page.tsx`;
    const entries = [
      entry("results/b.json", "{}"),
      entry(long, "x".repeat(700)),
      entry("results/a", ""),
    ];
    const back = readTar(writeTar(entries));
    expect(back.map((e) => e.path)).toEqual(["results/a", "results/b.json", long]);
    expect(back[2]!.data.toString()).toBe("x".repeat(700));
  });

  it("is deterministic", () => {
    const entries = [entry("results/x", "1"), entry("results/y", "2")];
    expect(packArchive(entries).equals(packArchive([...entries].reverse()))).toBe(true);
  });

  it("can be read by the system tar", async () => {
    const { execFileSync } = await import("node:child_process");
    const dir = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
    const file = path.join(dir, "a.tar.gz");
    writeFileSync(file, packArchive([entry("results/one.json", '{"ok":true}')]));
    expect(execFileSync("tar", ["-tzf", file], { encoding: "utf8" }).trim()).toBe(
      "results/one.json",
    );
  });
});

describe("collectResults", () => {
  it("takes the files at the top and code/, not a later study's folder", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
    for (const file of ["a.score.json", "code/a/src/x.tsx", "renderer/b.score.json"]) {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      writeFileSync(path.join(dir, file), "{}");
    }
    expect(collectResults(dir).map((e) => e.path)).toEqual([
      "results/a.score.json",
      "results/code/a/src/x.tsx",
    ]);
  });
});

describe("readArchive", () => {
  const archiveWith = (entries: TarEntry[]) => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "ds-fidelity-")), "a.tar.gz");
    writeFileSync(file, packArchive(entries));
    return file;
  };

  it("refuses entries that would land outside results/", () => {
    for (const bad of ["../evil", "results/../../evil", "/etc/passwd", "other/file", "results"]) {
      expect(() => readArchive(archiveWith([entry(bad, "")]))).toThrow(/refusing to extract/);
    }
    expect(readArchive(archiveWith([entry("results/ok.json", "{}")]))).toHaveLength(1);
  });
});

describe("privacyLeaks", () => {
  it("finds home paths and account events, also inside gzipped logs", () => {
    const log = gzipSync('{"type":"rate_limit_event"}\n{"cwd":"/home/someone/projects/x"}\n');
    const leaks = privacyLeaks(
      [
        entry("results/a.claude.json", '{"cwd":"./runs/a"}'),
        { path: "results/a.stream.jsonl.gz", data: log },
        entry("results/b.meta.json", "contact me@example.com"),
      ],
      ["me@example.com"],
    );
    expect(leaks).toEqual([
      "results/a.stream.jsonl.gz: /home/someone",
      "results/a.stream.jsonl.gz: rate_limit_event",
      "results/b.meta.json: me@example.com",
    ]);
  });

  it("skips screenshots", () => {
    expect(privacyLeaks([entry("results/a.png", "/home/x")])).toEqual([]);
  });
});
