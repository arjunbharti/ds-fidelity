export type Setup = "bare" | "rules" | "render" | "sbmcp";
export type Model = "sonnet" | "opus";
export type IssueKind = "build" | "code" | "look" | "a11y";

export interface Run {
  id: string;
  task: string;
  setup: Setup;
  model: Model;
  rep: number;
  pass: boolean;
  builds: boolean;
  clean: boolean;
  fidelity: Record<"score" | "text" | "x" | "y" | "type" | "variants", number | null>;
  axe: { run: number; ref: number; ids: string[] };
  pixelDiffPct: number | null;
  costUsd: number | null;
  seconds: number | null;
  turns: number | null;
  selfChecks: number | null;
  mcpCalls: number | null;
  issues: { kind: IssueKind; text: string }[];
  lookNotes: { text: string; examples: string[]; count: number }[];
  codeUrl: string;
  /** null for the pilot runs, which kept no event log */
  logUrl: string | null;
  img: string;
}

export interface Cell {
  pass: number;
  n: number;
  clean: number;
  fidelityMedian: number;
  costMedianUsd: number;
  secondsMedian: number;
}
export interface Excerpt {
  run: string;
  files: { path: string; code: string }[];
}
export interface Facts {
  title: string;
  designSystem: { name: string; by: string; license: string; url: string; commit: string };
  agent: string;
  models: Record<Model, string>;
  tasks: string[];
  setups: Setup[];
  setupLabels: Record<Setup, string>;
  setupDescriptions: Record<Setup, string>;
  runsPerCell: number;
  totalRuns: number;
  costUsdTotal: number;
  pooled: Record<Setup, { pass: number; n: number }>;
  cells: Record<string, Cell>;
  pValues: {
    note: string;
    selfCheckVsRules: Record<Model | "pooled", number>;
    rulesVsBare: Record<Model, number>;
    storybookVsRules: Record<Model, number>;
  };
  passRule: string[];
  findings: {
    selfCheck: {
      fidelityMedian: Record<Model, [number, number]>;
      costUsd: Record<Model, [number, number]>;
      seconds: string;
      medianRenders: number;
    };
    rulesHygiene: { sonnet: [number, number, number, number]; p: number };
    faqs: {
      runs: number;
      layoutMatched: number;
      matchedWithCss: number;
      dsWay: number;
      dsWayRuns: string[];
      hackExamples: string[];
      hackExcerpt: Excerpt;
      dsWayExcerpt: Excerpt;
    };
    examples: {
      hero: { design: string; run: string; why: string };
      selfCheck: { before: string; after: string; why: string };
      tag: { run: string };
    };
    opusVsSonnet: { opus: number; sonnet: number; n: number };
    tagContrast: string;
  };
  caveats: string[];
  repo: string;
  writeup: string;
  taskImg: Record<string, string>;
}

export type Box = [number, number, number, number];
export interface MarkText {
  t: string;
  ref: Box;
  run: Box | null;
  miss: ("missing" | "x" | "y" | "type")[];
  refType: [string, string, string];
  runType: [string, string, string] | null;
}
export interface Marks {
  texts: MarkText[];
  docHeight: number;
  refTexts: number;
}
