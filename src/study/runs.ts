import type { StudyConfig } from "./config.js";

export interface RunKey {
  page: string;
  setup: string;
  model: string;
  rep: number;
}

export const runId = ({ page, setup, model, rep }: RunKey) => `${page}-${setup}-${model}-${rep}`;

/**
 * Every run in the study, in the order the study ran them: one repetition of the whole matrix at a
 * time, so an interrupted batch still covers every cell evenly.
 */
export function allRuns(config: StudyConfig): RunKey[] {
  const runs: RunKey[] = [];
  for (let rep = 1; rep <= config.reps; rep++) {
    for (const { id: model } of config.models) {
      for (const { id: setup } of config.setups) {
        for (const page of config.pages) runs.push({ page, setup, model, rep });
      }
    }
  }
  return runs;
}

export function parseRunId(config: StudyConfig, id: string): RunKey {
  const parts = id.split("-");
  const [page = "", setup = "", model = "", repText = ""] = parts;
  const rep = Number(repText);
  const known =
    parts.length === 4 &&
    config.pages.includes(page) &&
    config.setups.some((s) => s.id === setup) &&
    config.models.some((m) => m.id === model) &&
    Number.isInteger(rep) &&
    rep >= 1 &&
    rep <= config.reps;
  if (!known) throw new Error(`"${id}" is not a run in this study (<page>-<setup>-<model>-<rep>)`);
  return { page, setup, model, rep };
}
