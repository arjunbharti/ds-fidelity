import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { fillLink, loadContent } from "../src/site-data/content.js";
import { loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";
import { allRuns, runId } from "../src/study/runs.js";

const config = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);
const content = loadContent("site/content.json");
const committed = new Set(
  execFileSync("git", ["ls-files", "study/sds/runs"], { encoding: "utf8" }).split("\n"),
);

describe("the code each agent wrote", () => {
  it("is committed for every run, where the site's Code link points", () => {
    const prefix = `${content.repository}/blob/main/`;
    const broken = allRuns(config)
      .map((key) =>
        fillLink(content.links.code, { repo: content.repository, id: runId(key), page: key.page }),
      )
      .filter((url) => !url.startsWith(prefix) || !committed.has(url.slice(prefix.length)));
    expect(broken).toEqual([]);
  });
});
