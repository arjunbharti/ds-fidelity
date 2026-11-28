import { asBoolean, asNumber, asObject, asString, readJson } from "../json.js";
import type { Fidelity } from "./fidelity.js";
import type { PixelDiff } from "./pixel-diff.js";

export interface TypeErrors {
  /** errors in src/ and scripts/, including the ones SDS already had */
  total: number;
  inTarget: number;
  targetLines: string[];
}

export interface ChangedFiles {
  added: string[];
  modified: string[];
  deleted: string[];
}

/** Field names are the published data format (`task` is the page, `cond` the setup). */
interface ScoreHeader {
  id: string;
  task: string;
  cond: string;
  model: string;
  rep: number;
  turns?: number;
  costUsd?: number;
  agentError?: boolean;
  seconds?: number;
}

export interface MissingFileScore extends ScoreHeader {
  fileExists: false;
}

export interface FullScore extends ScoreHeader {
  fileExists: true;
  changed: ChangedFiles;
  libraryEdits: number;
  sdsElements: number;
  intrinsicElements: number;
  sdsShare: number;
  bypassed: number;
  bypassedTags: Record<string, number>;
  customComponents: string[];
  customElements: number;
  styleProps: number;
  forbiddenImports: string[];
  hardcoded: number;
  hardcodedSamples: string[];
  tokenRefs: number;
  newCssFiles: number;
  newComponentFiles: number;
  tsc: TypeErrors;
  viteBuild: boolean;
  pageErrors: number | null;
  axeSerious: number | null;
  axeTotal: number | null;
  axeRefTotal: number;
  axeIds: string[];
  visual: PixelDiff | null;
  fidelity: Fidelity | null;
  builds: boolean;
  hygiene: boolean;
  clean: boolean;
  helperComponents: string[];
}

export type ScoreRecord = MissingFileScore | FullScore;

/** Reads a score file, checking the fields the report and the site rely on. */
export function readScore(file: string): ScoreRecord {
  const o = asObject(readJson(file), file);
  for (const key of ["id", "task", "cond", "model"]) asString(o[key], `${file}: ${key}`);
  asNumber(o.rep, `${file}: rep`);
  if (!asBoolean(o.fileExists, `${file}: fileExists`)) return o as unknown as MissingFileScore;
  for (const key of ["builds", "hygiene"]) asBoolean(o[key], `${file}: ${key}`);
  asNumber(o.axeRefTotal, `${file}: axeRefTotal`);
  if (o.fidelity !== null) asNumber(asObject(o.fidelity, `${file}: fidelity`).score, "score");
  return o as unknown as FullScore;
}
