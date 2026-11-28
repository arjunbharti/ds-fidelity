import {
  ShapeError,
  asArray,
  asBoolean,
  asNumber,
  asObject,
  asString,
  asStringArray,
  readJson,
  type JsonObject,
} from "../json.js";

export interface DesignSystem {
  name: string;
  by: string;
  license: string;
  url: string;
  /** git URL that `fetch` clones */
  repository: string;
  commit: string;
}

export interface Model {
  /** passed to `claude --model` */
  id: string;
  label: string;
}

export interface Setup {
  id: string;
  label: string;
  description: string;
  /** false: every AGENTS.md is deleted; true: they are imported through CLAUDE.md */
  rulesFiles: boolean;
  /** adds `npm run preview:design`, which renders the agent's page to task/preview.png */
  selfCheck: boolean;
  /** appended to the study prompt */
  prompt?: string;
  allowedTools: string[];
  mcpServers?: JsonObject;
}

/** A planned two-sided comparison of pass rates, reported per model and pooled. */
export interface Comparison {
  id: string;
  setup: string;
  baseline: string;
}

export interface StudyConfig {
  question: string;
  designSystem: DesignSystem;
  agent: string;
  pages: string[];
  models: Model[];
  reps: number;
  passThreshold: number;
  /** `{page}` and `{brief}` are filled in per run */
  prompt: string;
  allowedTools: string[];
  setups: Setup[];
  comparisons: Comparison[];
}

const ID = /^[A-Za-z0-9]+$/;

function asId(value: unknown, at: string) {
  const id = asString(value, at);
  // run IDs are "<page>-<setup>-<model>-<rep>", so the parts cannot contain dashes
  if (!ID.test(id)) throw new ShapeError(`${at}: "${id}" must be letters and digits only`);
  return id;
}

function unique(ids: string[], at: string) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) throw new ShapeError(`${at}: "${id}" appears twice`);
    seen.add(id);
  }
}

function parseSetup(value: unknown, at: string): Setup {
  const o = asObject(value, at);
  const setup: Setup = {
    id: asId(o.id, `${at}.id`),
    label: asString(o.label, `${at}.label`),
    description: asString(o.description, `${at}.description`),
    rulesFiles: asBoolean(o.rulesFiles, `${at}.rulesFiles`),
    selfCheck: o.selfCheck === undefined ? false : asBoolean(o.selfCheck, `${at}.selfCheck`),
    allowedTools:
      o.allowedTools === undefined ? [] : asStringArray(o.allowedTools, `${at}.allowedTools`),
  };
  if (o.prompt !== undefined) setup.prompt = asString(o.prompt, `${at}.prompt`);
  if (o.mcpServers !== undefined) setup.mcpServers = asObject(o.mcpServers, `${at}.mcpServers`);
  return setup;
}

export function parseConfig(raw: unknown): StudyConfig {
  const o = asObject(raw, "config");
  const ds = asObject(o.designSystem, "designSystem");
  const config: StudyConfig = {
    question: asString(o.question, "question"),
    designSystem: {
      name: asString(ds.name, "designSystem.name"),
      by: asString(ds.by, "designSystem.by"),
      license: asString(ds.license, "designSystem.license"),
      url: asString(ds.url, "designSystem.url"),
      repository: asString(ds.repository, "designSystem.repository"),
      commit: asString(ds.commit, "designSystem.commit"),
    },
    agent: asString(o.agent, "agent"),
    pages: asArray(o.pages, "pages", asId),
    models: asArray(o.models, "models", (v, at) => {
      const m = asObject(v, at);
      return { id: asId(m.id, `${at}.id`), label: asString(m.label, `${at}.label`) };
    }),
    reps: asNumber(o.reps, "reps"),
    passThreshold: asNumber(o.passThreshold, "passThreshold"),
    prompt: asString(o.prompt, "prompt"),
    allowedTools: asStringArray(o.allowedTools, "allowedTools"),
    setups: asArray(o.setups, "setups", parseSetup),
    comparisons: asArray(o.comparisons, "comparisons", (v, at) => {
      const c = asObject(v, at);
      return {
        id: asString(c.id, `${at}.id`),
        setup: asString(c.setup, `${at}.setup`),
        baseline: asString(c.baseline, `${at}.baseline`),
      };
    }),
  };

  unique(config.pages, "pages");
  unique(
    config.models.map((m) => m.id),
    "models",
  );
  unique(
    config.setups.map((s) => s.id),
    "setups",
  );
  unique(
    config.comparisons.map((c) => c.id),
    "comparisons",
  );
  if (!Number.isInteger(config.reps) || config.reps < 1) {
    throw new ShapeError("reps: expected a positive integer");
  }
  if (!(config.passThreshold > 0 && config.passThreshold <= 1)) {
    throw new ShapeError("passThreshold: expected a number in (0, 1]");
  }
  const setupIds = new Set(config.setups.map((s) => s.id));
  for (const c of config.comparisons) {
    for (const id of [c.setup, c.baseline]) {
      if (!setupIds.has(id)) throw new ShapeError(`comparisons.${c.id}: unknown setup "${id}"`);
    }
  }
  return config;
}

export function loadConfig(file: string): StudyConfig {
  return parseConfig(readJson(file));
}

export function findSetup(config: StudyConfig, id: string): Setup {
  const setup = config.setups.find((s) => s.id === id);
  if (!setup) throw new Error(`unknown setup "${id}"`);
  return setup;
}
