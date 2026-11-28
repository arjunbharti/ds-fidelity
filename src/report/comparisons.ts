import { fisherExact } from "../stats/fisher.js";
import type { StudyConfig } from "../study/config.js";
import type { ScoredRun } from "./load.js";

export interface GroupComparison {
  /** a model ID, or "pooled" */
  group: string;
  passes: number;
  n: number;
  baselinePasses: number;
  baselineN: number;
  p: number;
}

export interface ComparisonResult {
  id: string;
  setup: string;
  baseline: string;
  groups: GroupComparison[];
}

/** The study's planned comparisons of pass rates, per model and pooled over models. */
export function compareSetups(config: StudyConfig, runs: ScoredRun[]): ComparisonResult[] {
  const tally = (setup: string, model?: string) => {
    const group = runs.filter((r) => r.key.setup === setup && (!model || r.key.model === model));
    return { passes: group.filter((r) => r.pass).length, n: group.length };
  };
  return config.comparisons.map(({ id, setup, baseline }) => {
    const groups = [...config.models.map((m) => m.id), "pooled"].map((group) => {
      const model = group === "pooled" ? undefined : group;
      const a = tally(setup, model);
      const b = tally(baseline, model);
      const p = fisherExact(a.passes, a.n, b.passes, b.n);
      return { group, ...a, baselinePasses: b.passes, baselineN: b.n, p };
    });
    return { id, setup, baseline, groups };
  });
}
