import { chart, strip } from "./chart";
import {
  $,
  MODELS,
  PUBLISHED,
  SETUPS,
  TASKS,
  THRESHOLD_TEXT,
  byId,
  cell,
  count,
  esc,
  facts,
  fid,
  loadMarks,
  median,
  modelLabel,
  passes,
  pv,
  rich,
  runs,
  setupLabel,
  size,
  stateOf,
  taskLabel,
  thumb,
  thumbImg,
  usd,
  where,
} from "./lib";
import type { Excerpt, Model, Run, Setup } from "./types";

const ext = (href: string, text: string) =>
  `<a href="${esc(href)}" rel="noopener">${esc(text)}</a>`;
const SON = modelLabel("sonnet");
const OPU = modelLabel("opus");
/** Setup names as they read inside a sentence. */
const inSentence: Record<Setup, string> = {
  bare: "no rules",
  rules: "the rules file",
  render: "the self-check",
  sbmcp: "Storybook MCP",
};
const list = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

/* ── 1. The answer ───────────────────────────────────────────────────────────────────────────── */
export function hero() {
  const p = facts.pValues;
  return `
    <p class="small question">${esc(facts.title)}</p>
    <h1 id="h1">Let the agent look at its own work.</h1>
    <p class="dek">Claude Code rebuilt ${TASKS.length} pages of Figma’s Simple Design System ${facts.totalRuns} times under ${SETUPS.length} setups. A rules file and component docs barely moved the pass rate. One command that lets it screenshot its own page nearly doubled it.</p>
    <div class="hero-chart">${chart("hero")}</div>
    <p class="small note">A run passes only if it builds, uses only design-system components and tokens, matches the design (fidelity of at least ${THRESHOLD_TEXT}) and adds no new accessibility problems. Self-check against rules file: p = ${pv(p.selfCheckVsRules.pooled)} (${esc(p.note)}). <a href="#method">How it was measured</a></p>
    <p class="small byline">By Arjun Bharti · ${ext(facts.repo, "Code and data on GitHub")} · ${PUBLISHED}</p>`;
}

/* ── 2. One page, ten runs ───────────────────────────────────────────────────────────────────── */
/** The example's design, linked to the full-size image. */
function exampleDesign(task: string) {
  const [w, h] = size(`tasks/${task}`);
  const src = `${facts.taskImg[task]}.webp`;
  const alt = `The ${taskLabel(task)} design: three pricing cards centred under a heading`;
  const img = `<img src="${src}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
  const label = `The ${taskLabel(task)} design, full size, in a new tab`;
  return `<a class="shot" href="${src}" target="_blank" rel="noopener" aria-label="${label}">${img}</a>`;
}

/** One setup's row in the example: its name, how many passed, then the thumbnails. */
function exampleRow(setup: Setup, rs: Run[]) {
  const name = `<span class="rn">${esc(setupLabel(setup))}</span>`;
  const tally = `<span class="small">${passes(rs)} of ${rs.length} passed</span>`;
  return (
    `<div class="ex-row"><p class="ex-h">${name} ${tally}</p>` +
    `<div class="ex-t" data-grow>${rs.map(thumb).join("")}</div></div>`
  );
}

function example() {
  const task = "PricingGrid";
  const cellOf = (setup: Setup) => where({ task, setup, model: "sonnet" });
  const rules = cellOf("rules");
  const check = cellOf("render");
  const bare = cellOf("bare");
  const combos = TASKS.length * SETUPS.length * MODELS.length;
  const perSetup = facts.runsPerCell === 5 ? "five" : facts.runsPerCell;
  return `
  <section id="example" class="sec wrap" aria-labelledby="h-example" tabindex="-1">
    <div class="g">
      <div class="txt">
        <h2 id="h-example">One page, ten runs</h2>
        <p>${taskLabel(task)}, built by ${SON}. Same design, same model, ${perSetup} runs with each setup. With the rules file alone ${passes(rules)} of ${rules.length} passed: the code was clean, but the cards were squeezed to the left. With the self-check ${passes(check)} of ${check.length} passed. The command returns a picture, never a score; the agent has to look.</p>
      </div>
    </div>
    <div class="g ex" id="ex-grid">
      <figure class="ex-design">
        ${exampleDesign(task)}
        <figcaption class="small">The design, written by a person</figcaption>
      </figure>
      <div class="ex-rows">${exampleRow("rules", rules)}${exampleRow("render", check)}</div>
    </div>
    <p class="small note">This is one of ${combos} page, setup and model combinations, and single combinations are noisy. On this same page ${SON} with no rules passed ${passes(bare)} of ${bare.length}. Read the pooled chart above.</p>
  </section>`;
}

/* ── 3. Why it works, and where it cheats ────────────────────────────────────────────────────── */
/** Code, unedited. Each line is its own block, so a long line wraps under itself with a hanging indent. */
const lines = (code: string) =>
  code
    .split("\n")
    .map(
      (l) => `<span class="ln" style="--in:${l.length - l.trimStart().length}">${esc(l)}\n</span>`,
    )
    .join("");
/** One file of an excerpt: its path, then its code. */
const excerptFile = (f: Excerpt["files"][number]) =>
  `<p class="code-p"><code>${esc(f.path)}</code></p><pre aria-label="${esc(f.path)}"><code>${lines(f.code)}</code></pre>`;
function excerpt(title: string, x: Excerpt) {
  const openLink = `<a href="#/run/${esc(x.run)}" data-run="${esc(x.run)}">Open this run</a>`;
  const head = `<p class="code-h small"><span>${esc(title)}</span> ${openLink}</p>`;
  return `<div class="code">${head}${x.files.map(excerptFile).join("")}</div>`;
}

function why() {
  const f = facts.findings;
  const c = facts.cells;
  const look = (s: Setup) => count(where({ setup: s }), "look");
  const lookAndDirty = SETUPS.map((s) => ({
    s,
    n: where({ setup: s }).filter((r) => stateOf(r) === "look" && !r.clean).length,
  })).filter((x) => x.n > 0);
  const dirtyPhrases = lookAndDirty.map(
    (x, i) => `${x.n}${i ? "" : " of those"} with ${inSentence[x.s]}`,
  );
  const alsoDirty = dirtyPhrases.length ? `; ${list(dirtyPhrases)} also broke the code rules` : "";
  const built = runs.filter((r) => r.builds).length;
  const builtNote =
    built === runs.length
      ? `All ${runs.length} runs built.`
      : `${built} of ${runs.length} runs built.`;
  const [cleanBefore, , cleanAfter, cleanN] = f.rulesHygiene.sonnet;
  const sc = f.selfCheck;
  /** Before and after the self-check, as "a to b". */
  const fidelityChange = (m: Model) =>
    `${fid(sc.fidelityMedian[m][0])} to ${fid(sc.fidelityMedian[m][1])}`;
  const costChange = (m: Model) => `${usd(sc.costUsd[m][0])} to ${usd(sc.costUsd[m][1])}`;
  const calls = (m: Model) =>
    median(where({ setup: "sbmcp", model: m }).map((r) => r.mcpCalls ?? 0));
  const sb = facts.pValues.storybookVsRules;
  const q = f.faqs;
  const hackExample = rich("`" + q.hackExamples[0] + "`");
  const faqStrip = strip([
    { state: "pass", n: q.dsWay, label: "the design system’s way" },
    { state: "code", n: q.matchedWithCss, label: "with custom CSS" },
    { state: "look", n: q.runs - q.layoutMatched, label: "did not get the layout" },
  ]);
  const faqCode =
    excerpt("With custom CSS", q.hackExcerpt) + excerpt("The design system’s way", q.dsWayExcerpt);
  const tagTask = byId.get(f.examples.tag.run)!.task;
  const contrast = (m: Model) => {
    const rs = where({ task: tagTask, model: m });
    return `${rs.filter((r) => r.axe.run > r.axe.ref).length} of ${rs.length}`;
  };
  const head = (m: Model, what: string) => `<th scope="col">${modelLabel(m)} ${what}</th>`;
  const modelHeads =
    `<th scope="col"><span class="vh">Setup</span></th>` +
    head("sonnet", `passed, of ${c["sonnet/bare"].n}`) +
    head("opus", `passed, of ${c["opus/bare"].n}`) +
    head("sonnet", "median cost") +
    head("opus", "median cost");
  const modelRows = SETUPS.map((s) => {
    const son = c[`sonnet/${s}`];
    const opu = c[`opus/${s}`];
    const tds = [son.pass, opu.pass, usd(son.costMedianUsd), usd(opu.costMedianUsd)];
    return `<tr><th scope="row">${esc(setupLabel(s))}</th>${tds.map((v) => `<td>${v}</td>`).join("")}</tr>`;
  }).join("");

  return `
  <section id="why" class="sec wrap" aria-labelledby="h-why" tabindex="-1">
    <div class="g">
      <div class="txt">
        <h2 id="h-why">Why it works, and where it cheats</h2>
        <p>A run can fail in two ways. It can miss the design, or it can match the design and break the design system’s code rules to get there. Each setup fixes one of these.</p>
      </div>
    </div>
    <div class="why-chart">${chart("why")}</div>
    <p class="small note">Each failed run is counted once. “Did not match” means fidelity below ${THRESHOLD_TEXT}${alsoDirty}. ${builtNote}</p>

    <div class="paras">
      <div class="para">
        <h3>A rules file cleans the code. It does not fix the layout.</h3>
        <p>With the rules file, ${SON}’s clean-code count went from ${cleanBefore} to ${cleanAfter} of ${cleanN} (p = ${pv(f.rulesHygiene.p)}). Its passes went from ${c["sonnet/bare"].pass} to ${c["sonnet/rules"].pass}. Across both models the number of runs that missed the design stayed at ${look("bare")} and ${look("rules")}.</p>
      </div>
      <div class="para">
        <h3>The self-check fixes the layout.</h3>
        <p>Runs that missed the design fell from ${look("rules")} to ${look("render")}. Median fidelity rose from ${fidelityChange("sonnet")} for ${SON} and ${fidelityChange("opus")} for ${OPU}. It costs more: ${esc(sc.seconds)} per run, and a median of ${costChange("sonnet")} for ${SON} and ${costChange("opus")} for ${OPU}. The agent looked a median of ${sc.medianRenders} times.</p>
      </div>
      <div class="para">
        <h3>Storybook MCP showed no gain here.</h3>
        <p>Passes went from ${facts.pooled.rules.pass} to ${facts.pooled.sbmcp.pass} of ${facts.pooled.sbmcp.n} (p = ${pv(sb.sonnet)} for ${SON}, ${pv(sb.opus)} for ${OPU}). The agents did use it: a median of ${calls("sonnet")} calls per run for ${SON} and ${calls("opus")} for ${OPU}. With 60 runs a side only a large difference would show, so this means no large effect, not no effect. Two things to know: Storybook had to be upgraded in a separate copy to run the MCP add-on, and its one visual tool returns links to stories, which a headless agent cannot open.</p>
      </div>
    </div>

    <div class="findings">
      <article class="g finding">
        <div class="f-txt">
          <h3>On ${taskLabel("FAQs")}, agents matched the design by breaking the design system.</h3>
          <p>The ${taskLabel("FAQs")} page needs its accordion in a centred column. ${q.layoutMatched} of ${q.runs} runs got that layout, and ${q.matchedWithCss} of them did it with custom CSS or inline styles such as ${hackExample}. ${q.dsWay} used the design system’s own layout props. That is the cheat: the page looks right and the code is wrong.</p>
        </div>
        <div class="f-ev">
          ${faqStrip}
          <div class="codes">${faqCode}</div>
          <p class="small">Counts are the write-up’s layout check for this page, not the ${THRESHOLD_TEXT} fidelity score.</p>
        </div>
      </article>

      <article class="g finding">
        <div class="f-txt">
          <h3>${OPU} beat ${SON} on every setup, at about twice the cost.</h3>
          <p>${OPU} passed ${f.opusVsSonnet.opus} of ${f.opusVsSonnet.n} runs, ${SON} ${f.opusVsSonnet.sonnet}. The whole experiment cost ${usd(facts.costUsdTotal)}.</p>
        </div>
        <div class="f-ev">
          <table class="tbl">
            <thead><tr>${modelHeads}</tr></thead>
            <tbody>${modelRows}</tbody>
          </table>
        </div>
      </article>

      <article class="g finding">
        <div class="f-txt">
          <h3>${SON} kept picking a tag that fails contrast.</h3>
          <p>${esc(f.tagContrast)} ${contrast("sonnet")} ${SON} runs on this page added a contrast problem. ${OPU}: ${contrast("opus")}.</p>
        </div>
        <div class="f-ev crops" id="tag-crops"></div>
      </article>
    </div>
  </section>`;
}

/* ── 4. All runs ─────────────────────────────────────────────────────────────────────────────── */
function gallerySection() {
  const byTask = TASKS.map((t) => ({ t, rs: where({ task: t }) })).map((x) => ({
    ...x,
    n: passes(x.rs),
  }));
  const easy = byTask.reduce((a, b) => (b.n > a.n ? b : a));
  const hard = byTask.reduce((a, b) => (b.n < a.n ? b : a));
  return `
  <section id="runs" class="sec wrap" aria-labelledby="h-runs" tabindex="-1">
    <div class="g">
      <div class="txt">
        <h2 id="h-runs">All ${facts.totalRuns} runs</h2>
        <p>${taskLabel(easy.t)} passed ${easy.n} of ${easy.rs.length} times. ${taskLabel(hard.t)} passed ${hard.n} of ${hard.rs.length}. Pick a page, then open any run to see it beside the design and read why it passed or failed.</p>
      </div>
    </div>
    <div id="gallery" class="gal"></div>
  </section>`;
}

/* ── 5. Method and limits ────────────────────────────────────────────────────────────────────── */
function method() {
  const ds = facts.designSystem;
  const p = facts.pValues;
  const per = facts.runsPerCell * MODELS.length;
  const runCount = `${TASKS.length} pages × ${SETUPS.length} setups × ${MODELS.length} models × ${facts.runsPerCell} runs = ${facts.totalRuns} runs`;
  const system = `${ext(ds.url, ds.name)} by ${esc(ds.by)}, commit <code>${esc(ds.commit)}</code>, ${esc(ds.license)} licence`;
  const designItems = TASKS.map(
    (t) =>
      `<li><span class="shot">${thumbImg(facts.taskImg[t])}</span><span class="small">${taskLabel(t)}</span></li>`,
  ).join("");
  const ruleCount = facts.passRule.length === 4 ? "four" : facts.passRule.length;
  const ruleItems = facts.passRule
    .map((r) => `<li>${cell("pass")}<span>${esc(r)}</span></li>`)
    .join("");
  const setupCount = SETUPS.length === 4 ? "four" : SETUPS.length;
  const setupItems = SETUPS.map(
    (s) => `<div><dt>${esc(setupLabel(s))}</dt><dd>${esc(facts.setupDescriptions[s])}</dd></div>`,
  ).join("");
  const pageHeads = SETUPS.map((s) => `<th scope="col">${esc(setupLabel(s))}</th>`).join("");
  const pageRows = TASKS.map((t) => {
    const tds = SETUPS.map((s) => `<td>${passes(where({ task: t, setup: s }))} of ${per}</td>`);
    return `<tr><th scope="row">${taskLabel(t)}</th>${tds.join("")}</tr>`;
  }).join("");
  const selfP = p.selfCheckVsRules;
  const rulesP = p.rulesVsBare;
  return `
  <section id="method" class="sec wrap" aria-labelledby="h-method" tabindex="-1">
    <div class="g">
      <div class="txt"><h2 id="h-method">Method and limits</h2></div>
    </div>
    <div class="g method">
      <div class="m-main">
        <h3>How it was run.</h3>
        <p>${runCount}. Agent: ${esc(facts.agent)}. Design system: ${system}. Each run got a screenshot of the design and design notes. Total cost ${usd(facts.costUsdTotal)}.</p>
        <ul class="designs">${designItems}</ul>

        <h3>The pass rule.</h3>
        <p>A run passes only if all ${ruleCount} are true. The four parts and the 0.90 threshold were set before the results came in; which local helpers count as clean code changed afterwards (see the limits below).</p>
        <ul class="rule">${ruleItems}</ul>

        <h3>The ${setupCount} setups.</h3>
        <dl class="setups">${setupItems}</dl>

        <details class="by-page">
          <summary><span>Passes by page and setup</span></summary>
          <table class="tbl">
            <thead><tr><th scope="col"><span class="vh">Page</span></th>${pageHeads}</tr></thead>
            <tbody>${pageRows}</tbody>
          </table>
        </details>
      </div>
      <div class="m-side">
        <h3>Read before you quote this.</h3>
        <ol class="caveats">${facts.caveats.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
        <p class="small">p-values: ${esc(p.note)}. Self-check against rules file: ${SON} ${pv(selfP.sonnet)}, ${OPU} ${pv(selfP.opus)}, pooled ${pv(selfP.pooled)}. Rules file against no rules: ${SON} ${pv(rulesP.sonnet)}, ${OPU} ${pv(rulesP.opus)}.</p>
      </div>
    </div>
  </section>`;
}

export const page = () => example() + why() + gallerySection() + method();

export function footer() {
  const ds = facts.designSystem;
  const parts = [
    "ds-fidelity by Arjun Bharti",
    ext(facts.repo, "Repository"),
    ext(facts.writeup, "Full write-up"),
    `${ext(ds.url, "Simple Design System")} (${esc(ds.license)})`,
    PUBLISHED,
  ];
  return `<p class="small">${parts.map((x) => `<span>${x}</span>`).join("")}</p>`;
}

/** Tag close-ups, cropped from the real screenshots at the tag's measured position. */
export function tagCrops() {
  const el = $("#tag-crops");
  const run = byId.get(facts.findings.examples.tag.run)!;
  loadMarks(run.id).then((m) => {
    const tag = m?.texts.find((t) => t.run && t.runType && t.refType[2] !== t.runType[2]);
    if (!tag || !tag.run) return void el.remove();
    const W = 460;
    const H = 72;
    const crop = (path: string, key: string, box: number[], alt: string) => {
      const x = Math.max(0, Math.min(1280 - W, box[0] - 300));
      const y = Math.max(0, box[1] - 27);
      const [w, h] = size(key);
      const offset = `width:${(1280 / W) * 100}%;left:${(-x / W) * 100}%;top:${(-y / H) * 100}%`;
      const img = `<img src="${path}.webp" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" style="${offset}">`;
      return `<span class="shot crop" style="aspect-ratio:${W}/${H}">${img}</span>`;
    };
    const name = `${modelLabel(run.model)}, ${setupLabel(run.setup).toLowerCase()}, run ${run.rep}`;
    const designAlt = `The design: a light green tag with dark green text reading ${tag.t}`;
    const runAlt = `The run: a solid green tag with pale text reading ${tag.t}`;
    const designCrop = crop(facts.taskImg[run.task], `tasks/${run.task}`, tag.ref, designAlt);
    const runCrop = crop(run.img, `runs/${run.id}`, tag.run, runAlt);
    const link = `<a class="crop-link" href="#/run/${run.id}" data-run="${run.id}" aria-label="Open ${name}">${runCrop}</a>`;
    el.innerHTML = `
      <figure>${designCrop}<figcaption class="small">The design</figcaption></figure>
      <figure>${link}<figcaption class="small">${name}</figcaption></figure>`;
  });
}
