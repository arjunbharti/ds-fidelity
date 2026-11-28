import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "playwright";
import type { AxeSummary } from "./types.js";

/** axe on the rendered page, counted in nodes: every failing element counts once per rule. */
export async function auditAccessibility(page: Page): Promise<AxeSummary> {
  const { violations } = await new AxeBuilder({ page }).include("#root").analyze();
  const nodes = (impacts?: string[]) =>
    violations
      .filter((v) => !impacts || impacts.includes(v.impact ?? ""))
      .reduce((n, v) => n + v.nodes.length, 0);
  return {
    violations: violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      targets: v.nodes.map((n) => ({
        target: n.target.join(" "),
        html: n.html.slice(0, 160),
        summary: (n.failureSummary || "").slice(0, 200),
      })),
    })),
    seriousOrCritical: nodes(["serious", "critical"]),
    total: nodes(),
  };
}
