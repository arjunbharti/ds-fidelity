import { existsSync } from "node:fs";
import { readScore, type ScoreRecord } from "../score/record.js";
import type { StudyConfig } from "../study/config.js";
import { resultFile, type StudyPaths } from "../study/paths.js";
import { allRuns, runId, type RunKey } from "../study/runs.js";
import { fidelityScore, passes } from "./pass.js";
import { readStreamStats, type StreamStats } from "./stream-stats.js";

export interface ScoredRun {
  key: RunKey;
  id: string;
  score: ScoreRecord;
  pass: boolean;
  builds: boolean;
  hygiene: boolean;
  fidelity: number;
  stream: StreamStats | null;
}

/** Every run of the study that has a score file, in study order. */
export function loadScoredRuns(config: StudyConfig, paths: StudyPaths): ScoredRun[] {
  const runs: ScoredRun[] = [];
  for (const key of allRuns(config)) {
    const id = runId(key);
    const file = resultFile(paths, id, ".score.json");
    if (!existsSync(file)) continue;
    const score = readScore(file);
    runs.push({
      key,
      id,
      score,
      pass: passes(score, config.passThreshold),
      builds: score.fileExists && score.builds,
      hygiene: score.fileExists && score.hygiene,
      fidelity: fidelityScore(score),
      stream: readStreamStats(paths, id),
    });
  }
  return runs;
}
