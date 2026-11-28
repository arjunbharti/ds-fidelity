import { formatFixed } from "../report/python-format.js";
import type { ScoreRecord } from "../score/record.js";

export type IssueKind = "build" | "code" | "look" | "a11y";

export interface Issue {
  kind: IssueKind;
  text: string;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const code = (s: string) => `\`${s}\``;

function buildIssues(s: Extract<ScoreRecord, { fileExists: true }>): Issue[] {
  const issues: Issue[] = [];
  if (!s.viteBuild) issues.push({ kind: "build", text: "Doesn't build" });
  if (s.tsc.inTarget) {
    issues.push({ kind: "build", text: `${plural(s.tsc.inTarget, "type error")} in its file` });
  }
  if (s.pageErrors) issues.push({ kind: "build", text: "Crashes when rendered" });
  return issues;
}

function codeIssues(s: Extract<ScoreRecord, { fileExists: true }>): Issue[] {
  const texts: string[] = [];
  if (s.styleProps) texts.push(plural(s.styleProps, "inline style"));
  if (s.hardcoded) {
    const samples = s.hardcodedSamples.slice(0, 2).map(code).join(", ");
    texts.push(`${plural(s.hardcoded, "hard-coded value")}${samples ? ` (${samples})` : ""}`);
  }
  if (s.newCssFiles) texts.push(`Wrote ${plural(s.newCssFiles, "new CSS file")}`);
  if (s.bypassed) {
    const tags = Object.keys(s.bypassedTags).map((tag) => code(`<${tag}>`));
    texts.push(`Raw HTML where SDS has a component (${tags.join(", ")})`);
  }
  if (s.customComponents.length) {
    texts.push(`Built its own components: ${s.customComponents.map(code).join(", ")}`);
  }
  if (s.libraryEdits) texts.push("Edited the design system's own files");
  if (s.forbiddenImports.length) {
    texts.push(`Imported outside the design system: ${s.forbiddenImports.map(code).join(", ")}`);
  }
  return texts.map((text) => ({ kind: "code", text }));
}

/** Plain-language reasons a run failed, in the order the pass rule checks them. */
export function issuesOf(score: ScoreRecord, fidelity: number, threshold: number): Issue[] {
  if (!score.fileExists) return [{ kind: "build", text: "Never wrote the component file" }];
  const issues = [...buildIssues(score), ...codeIssues(score)];
  if (fidelity < threshold) {
    const text = `Doesn't match the design closely enough (${formatFixed(fidelity, 2)}, needs ${formatFixed(threshold, 2)})`;
    issues.push({ kind: "look", text });
  }
  const { axeTotal, axeRefTotal } = score;
  if (axeTotal === null || axeTotal > axeRefTotal) {
    const ids = score.axeIds.join(", ") || "unknown";
    const added = plural((axeTotal ?? 0) - axeRefTotal, "new accessibility problem");
    issues.push({ kind: "a11y", text: `${added} (${ids})` });
  }
  return issues;
}
