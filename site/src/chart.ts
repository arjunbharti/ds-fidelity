import { SETUPS, cell, count, esc, facts, setupLabel, stateOf, where, type State } from "./lib";
import type { Run, Setup } from "./types";

/** Short descriptors under the setup names in the first chart. The full descriptions are in Method. */
const DESCRIPTORS: Record<Setup, string> = {
  bare: "The screenshot and design notes only",
  rules: "The design system’s own rules files",
  render: "Rules, plus one command that screenshots its own page",
  sbmcp: "Rules, plus component docs over MCP",
};

/** Cell order inside a row: passed, then code rules, accessibility only, did not match. */
const RANK: State[] = ["pass", "code", "a11y", "build", "look"];
type Failure = { state: State; short: string; long: string };
export const FAILURES: Failure[] = [
  { state: "code", short: "broke the code rules", long: "Matched, but broke the code rules" },
  { state: "a11y", short: "accessibility only", long: "Accessibility only" },
  { state: "build", short: "did not build", long: "Did not build" },
  { state: "look", short: "did not match", long: "Did not match the design" },
];

/** The runs of one setup in cell order. Each cell is one specific run. */
export const ordered = (setup: Setup): Run[] =>
  where({ setup })
    .map((r, i) => ({ r, i }))
    .sort((a, b) => RANK.indexOf(stateOf(a.r)) - RANK.indexOf(stateOf(b.r)) || a.i - b.i)
    .map((x) => x.r);

/** A key: one cell followed by what it stands for. */
const key = (state: State, text: string, cls = "key") =>
  `<span class="${cls}">${cell(state)}${text}</span>`;

/** One setup's row: its name, one cell per run, and the tally. The row links to that setup's runs. */
function chartRow(s: Setup, hero: boolean) {
  const rs = ordered(s);
  const pooled = facts.pooled[s];
  const cells = rs
    .map((r, i) => cell(stateOf(r), ` data-run="${esc(r.id)}" style="--i:${i}"`, hero))
    .join("");
  const fails = FAILURES.map((f) => ({ ...f, n: count(rs, f.state) })).filter((f) => f.n > 0);
  // the link's name is its setup plus the numbers; the visible descriptor and tally are left to sighted readers
  const spoken = hero
    ? `: ${pooled.pass} of ${pooled.n} runs passed. Show these runs.`
    : `: ${pooled.pass} passed, ${fails.map((f) => `${f.n} ${f.short}`).join(", ")}. Show these runs.`;
  const descriptor = hero ? esc(DESCRIPTORS[s]) : `${pooled.pass} passed`;
  const name =
    `<span class="rn">${esc(setupLabel(s))}<span class="vh">${spoken}</span></span>` +
    `<span class="rd small" aria-hidden="true">${descriptor}</span>`;
  const tally = hero
    ? `<span class="count">${pooled.pass}</span><span class="small">of ${pooled.n}</span>`
    : fails.map((f) => key(f.state, `${f.n} ${f.short}`, "key small")).join("");
  return (
    `<a class="row${s === "render" ? " lead-row" : ""}" href="#/setup/${s}">` +
    `<span class="row-name">${name}</span>` +
    `<span class="cells" aria-hidden="true">${cells}</span>` +
    `<span class="row-tally" aria-hidden="true">${tally}</span>` +
    `</a>`
  );
}

/** The chart's numbers as a table, for screen readers. `used` are the failure kinds that occur. */
function chartTable(hero: boolean, used: Failure[]) {
  const caption = hero ? "Runs passed and failed, by setup" : "Why runs failed, by setup";
  const failHeads = hero
    ? `<th scope="col">Failed</th>`
    : used.map((f) => `<th scope="col">${f.long}</th>`).join("");
  const head = `<tr><th scope="col">Setup</th><th scope="col">Passed</th>${failHeads}</tr>`;
  const body = SETUPS.map((s) => {
    const rs = where({ setup: s });
    const p = facts.pooled[s];
    const fails = hero
      ? `<td>${p.n - p.pass}</td>`
      : used.map((f) => `<td>${count(rs, f.state)}</td>`).join("");
    return `<tr><th scope="row">${esc(setupLabel(s))}</th><td>${p.pass}</td>${fails}</tr>`;
  }).join("");
  return (
    `<div class="vh"><table><caption>${caption}</caption>` +
    `<thead>${head}</thead><tbody>${body}</tbody></table></div>`
  );
}

/** The key above the "why" chart: passed, then each kind of failure that occurs. */
function chartLegend(used: Failure[]) {
  const keys = key("pass", "Passed") + used.map((f) => key(f.state, f.long)).join("");
  return `<p class="legend small" aria-hidden="true">${keys}</p>`;
}

/** The results chart. "hero" shows passed and failed; "why" splits the failures three ways. */
export function chart(form: "hero" | "why") {
  const hero = form === "hero";
  const rows = SETUPS.map((s) => chartRow(s, hero)).join("");
  const used = FAILURES.filter((f) => SETUPS.some((s) => count(where({ setup: s }), f.state) > 0));
  const legend = hero ? "" : chartLegend(used);
  const foot = hero ? `<p class="chart-foot small">Each square is one run. Solid: passed.</p>` : "";
  const table = chartTable(hero, used);
  return `${legend}<div class="chart chart-${form}" id="chart-${form}">${rows}</div>${foot}${table}`;
}

/** A strip of cells in labelled groups, not interactive. */
export function strip(groups: { state: State; n: number; label: string }[]) {
  const cells = groups.map((g) => cell(g.state).repeat(g.n)).join("");
  const keys = groups.map((g) => key(g.state, `${g.n} ${g.label}`, "key small")).join("");
  return (
    `<div class="strip"><div class="cells cells-20" aria-hidden="true">${cells}</div>` +
    `<p class="keys">${keys}</p></div>`
  );
}
