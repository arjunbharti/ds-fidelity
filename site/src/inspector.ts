import { currentTask, selectTask } from "./gallery";
import {
  $,
  $$,
  REASON,
  SETUPS,
  THRESHOLD,
  THRESHOLD_TEXT,
  byId,
  cell,
  esc,
  facts,
  fid,
  icon,
  loadMarks,
  modelLabel,
  plural,
  reduced,
  issueHtml,
  runName,
  setupLabel,
  size,
  sorted,
  stateOf,
  switchButton,
  taskLabel,
  usd,
} from "./lib";
import {
  describe,
  designOverlay,
  differing,
  groupDiffs,
  placeRef,
  runOverlay,
  type DiffGroup,
} from "./marks";
import type { IssueKind, MarkText, Run } from "./types";

type VT = { finished: Promise<void>; ready: Promise<void> };
type VTDocument = Document & { startViewTransition?: (cb: () => void) => VT };
/** Runs `after` when the transition ends. A transition cut short by the next one is not an error. */
const settle = (t: VT, after: () => void) => {
  t.ready.catch(() => {});
  t.finished.then(after, after);
};

let dlg: HTMLDialogElement;
let cur: Run | null = null;
let opener: HTMLElement | null = null;
let openedId = "";
let texts: MarkText[] = [];
let sel: number | null = null;
let diffOn = false;
/** The selection was made on opening, not by the reader; Escape then closes rather than clears. */
let autoSel = false;
/** Heights of the design and run screenshots shown, in page pixels, and the run the close-up was last placed for. */
let zh = { design: 0, run: 0 };
let placedFor = "";
/** The rows of the difference list. Every differing text is in exactly one row. */
let groups: DiffGroup[] = [];
const narrow = () => matchMedia("(max-width: 899px)").matches;
/** The rail sits beside the stage, so there is room for the close-up under the screenshots. */
const wide = () => matchMedia("(min-width: 1100px)").matches;

type Check = { kind: IssueKind; name: string; ok: (r: Run) => boolean };
const CHECKS: Check[] = [
  { kind: "build", name: "Builds", ok: (r) => r.builds },
  { kind: "code", name: "Clean code", ok: (r) => r.clean },
  { kind: "look", name: "Matches the design", ok: (r) => (r.fidelity.score ?? 0) >= THRESHOLD },
  { kind: "a11y", name: "No new accessibility problems", ok: (r) => r.axe.run <= r.axe.ref },
];
type Bar = [keyof Run["fidelity"], string];
const BARS: Bar[] = [
  ["text", "Text present"],
  ["x", "Horizontal alignment"],
  ["y", "Vertical alignment"],
  ["type", "Typography"],
  ["variants", "Look-defining variants"],
];

const list = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
/** One short sentence. The four check rows under it carry the detail. */
function verdict(r: Run) {
  if (r.pass) return `Passed all ${CHECKS.length === 4 ? "four" : CHECKS.length} checks.`;
  return `Failed on ${list(CHECKS.filter((c) => !c.ok(r)).map((c) => REASON[c.kind]))}.`;
}
/** Why a check failed, with a way to the file when the failure is in the code. */
function reasons(r: Run, kind: IssueKind) {
  const out = r.issues
    .filter((i) => i.kind === kind)
    .map((i) => `<span class="small why">${issueHtml(r, i)}</span>`)
    .join("");
  return kind === "code"
    ? `${out}<a class="small why-link" href="${esc(r.codeUrl)}" rel="noopener">Open the code</a>`
    : out;
}

const position = (r: Run) =>
  `${taskLabel(r.task)} · ${setupLabel(r.setup)} · ${modelLabel(r.model)} · run ${r.rep} of ${facts.runsPerCell}`;

/** One row of the check list: its result as a cell, its name and, if it failed, why. */
function checkRow(r: Run, c: Check) {
  const good = c.ok(r);
  const name = `<span>${c.name}</span><span class="vh">: ${good ? "passed" : "failed"}</span>`;
  return `<li>${cell(good ? "pass" : "a11y")}<div>${name}${good ? "" : reasons(r, c.kind)}</div></li>`;
}

/** One part of the fidelity score: its name, its value and a bar as long as the value. */
function barRow(r: Run, [k, label]: Bar) {
  const v = r.fidelity[k];
  const width = v == null ? 0 : Math.round(v * 1000) / 10;
  const bar = `<span class="bar" aria-hidden="true"><span style="width:${width}%"></span></span>`;
  return `<li class="small"><span>${label}</span><span>${v == null ? "n/a" : fid(v)}</span>${bar}</li>`;
}

/** The model, and whichever of cost, time, turns, self-check renders and MCP calls were recorded. */
function metaList(r: Run) {
  const meta: [string, string][] = [["Model", esc(facts.models[r.model])]];
  if (r.costUsd != null) meta.push(["Cost", usd(r.costUsd)]);
  if (r.seconds != null) meta.push(["Time", `${r.seconds} s`]);
  if (r.turns != null) meta.push(["Turns", String(r.turns)]);
  if (r.selfChecks != null) meta.push(["Self-check renders", String(r.selfChecks)]);
  if (r.mcpCalls != null) meta.push(["MCP calls", String(r.mcpCalls)]);
  const items = meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  return `<dl class="meta small">${items}</dl>`;
}

function rail(r: Run) {
  const checks = CHECKS.map((c) => checkRow(r, c)).join("");
  const bars = BARS.map((b) => barRow(r, b)).join("");
  const score = `<span class="lead">${fid(r.fidelity.score)}</span>`;
  const code = `<a href="${esc(r.codeUrl)}" rel="noopener">Code</a>`;
  const log = r.logUrl ? `<a href="${esc(r.logUrl)}" rel="noopener">Log</a>` : "";
  return `
    <h3 class="verdict" id="insp-verdict">${esc(verdict(r))}</h3>
    <ul class="checks">${checks}</ul>
    <div class="fid">
      <p>${score} <span class="small">fidelity, needs ${THRESHOLD_TEXT}</span></p>
      <ul>${bars}</ul>
    </div>
    <div class="diffs" id="insp-diffs" hidden></div>
    ${metaList(r)}
    <p class="small links">${code}${log}</p>
    <p class="rail-id"><code>${esc(r.id)}</code></p>`;
}

/* ── Differences ─────────────────────────────────────────────────────────────────────────────── */
const runSvg = () => dlg.querySelector<SVGSVGElement>(".pane-run svg.mk");
const designSvg = () => dlg.querySelector<SVGSVGElement>(".pane-design svg.mk");

function read() {
  const out = $("#insp-read", dlg);
  if (!texts.length || !diffOn) out.textContent = "";
  else if (sel == null)
    out.textContent = `${plural(texts.length, "text differs", "texts differ")} from the design. Select an outline to read it.`;
  else out.textContent = describe(texts[sel]);
}

/** One row of the difference list. markRows fills in its count. */
const diffRow = (g: DiffGroup, i: number) =>
  `<li><button class="diff" type="button" data-group="${i}"><span>${esc(g.label)}</span><span class="small"></span></button></li>`;

/** The difference list: one row per kind of difference. The counts add up to the number of outlines. */
function listDiffs() {
  const el = $("#insp-diffs", dlg);
  el.hidden = groups.length === 0;
  const rows = groups.map(diffRow).join("");
  el.innerHTML = `<h4 class="small">Differences: ${plural(texts.length, "text")}</h4><ul>${rows}</ul>`;
  markRows();
}
function markRows() {
  for (const b of $$<HTMLButtonElement>(".diff", dlg)) {
    const g = groups[Number(b.dataset.group)];
    const at = sel == null ? -1 : g.texts.indexOf(sel);
    if (at < 0) b.removeAttribute("aria-pressed");
    else b.setAttribute("aria-pressed", "true");
    b.lastElementChild!.textContent =
      at < 0 ? plural(g.texts.length, "text") : `${at + 1} of ${g.texts.length}`;
  }
}

/** Under 900px one image shows at a time and this flips it in place. */
function setView(v: "run" | "design") {
  dlg.dataset.view = v;
  for (const b of $$<HTMLButtonElement>(".vw-b", dlg))
    b.setAttribute("aria-pressed", String(b.dataset.view === v));
}

/* ── The close-up ─────────────────────────────────────────────────────────────────────────────── */
const ZPAD = 32;
const OPAD = 4;
/** Places one close-up: the screenshot at scale `k`, centred on (cx, cy) but never past its edges. */
function place(
  c: HTMLElement,
  b: number[],
  [cx, cy]: number[],
  k: number,
  ih: number,
  gone: boolean,
) {
  const w = c.clientWidth;
  const h = c.clientHeight;
  const off = (centre: number, view: number, total: number) =>
    Math.round(
      total * k <= view
        ? (view - total * k) / 2
        : Math.min(0, Math.max(view - total * k, view / 2 - centre * k)),
    );
  const tx = off(cx, w, 1280);
  const ty = off(cy, h, ih);
  (c.firstElementChild as HTMLElement).style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
  const o = c.lastElementChild as HTMLElement;
  o.style.transform = `translate(${Math.round(tx + b[0] * k) - OPAD}px, ${Math.round(ty + b[1] * k) - OPAD}px)`;
  o.style.width = `${Math.round(b[2] * k) + OPAD * 2}px`;
  o.style.height = `${Math.round(b[3] * k) + OPAD * 2}px`;
  o.classList.toggle("gone", gone);
}
/**
 * The selected difference at up to actual size, the design on the left and the run on the right, at one
 * scale. When both places fit in one view at a fair scale, both views share an origin, so a shift shows as
 * an offset between them; otherwise each view is centred on its own text.
 */
function zoom() {
  const z = $("#insp-zoom", dlg);
  const m = sel == null || !diffOn ? null : texts[sel];
  z.classList.toggle("has", !!m);
  if (!m || !cur || !wide()) return;
  const [cd, cr] = $$<HTMLElement>(".zoom-c", z);
  const w = cd.clientWidth;
  const h = cd.clientHeight;
  if (!w || !h) return;
  const ref = m.ref;
  const run = m.run ?? m.ref;
  const fit = (bw: number, bh: number) =>
    Math.min(1, (w - ZPAD * 2) / Math.max(bw, 1), (h - ZPAD * 2) / Math.max(bh, 1));
  const own = fit(Math.max(ref[2], run[2]), Math.max(ref[3], run[3]));
  const x0 = Math.min(ref[0], run[0]);
  const y0 = Math.min(ref[1], run[1]);
  const x1 = Math.max(ref[0] + ref[2], run[0] + run[2]);
  const y1 = Math.max(ref[1] + ref[3], run[1] + run[3]);
  const shared = fit(x1 - x0, y1 - y0);
  const together = shared >= own * 0.6;
  const k = together ? shared : own;
  const at = (b: number[]) =>
    together ? [(x0 + x1) / 2, (y0 + y1) / 2] : [b[0] + b[2] / 2, b[1] + b[3] / 2];
  // a new run, or a new size: place at once; moving between differences of one run pans
  const jump = placedFor !== `${cur.id} ${w}x${h}`;
  if (jump) z.classList.add("jump");
  place(cd, ref, at(ref), k, zh.design, false);
  place(cr, run, at(run), k, zh.run, !m.run);
  $("#insp-zoom-k", dlg).textContent =
    k >= 1 ? "actual size" : `${Math.round(k * 100)}% of actual size`;
  if (jump) {
    void z.offsetWidth;
    z.classList.remove("jump");
    placedFor = `${cur.id} ${w}x${h}`;
  }
}

function select(i: number | null, reveal = false) {
  sel = i;
  autoSel = false;
  const svg = runSvg();
  svg?.classList.toggle("has-sel", i != null);
  for (const g of $$<SVGGElement>(".mk-g", dlg))
    g.classList.toggle("sel", Number(g.dataset.i) === i);
  const m = i == null ? null : texts[i];
  placeRef(svg, m);
  placeRef(designSvg(), m);
  if (m) setView("run");
  if (m && reveal) {
    const scroll = $("#insp-scroll", dlg);
    const k = $("#insp-run", dlg).getBoundingClientRect().width / 1280;
    const box = m.run ?? m.ref;
    const top = box[1] * k;
    if (
      top < scroll.scrollTop + 24 ||
      top + box[3] * k > scroll.scrollTop + scroll.clientHeight - 24
    )
      scroll.scrollTop = Math.max(0, top - scroll.clientHeight / 3);
  }
  markRows();
  read();
  zoom();
}

/**
 * Turns the outlines on or off. With the rail beside the stage, turning them on also selects the first
 * difference of the first row, so the close-up opens on something rather than on an empty box.
 */
function setDiff(on: boolean, first = true) {
  diffOn = on && texts.length > 0;
  $("#insp-diff", dlg).setAttribute("aria-checked", String(diffOn));
  runSvg()?.classList.toggle("on", diffOn);
  dlg.classList.toggle("diff-on", diffOn);
  if (!diffOn) select(null);
  else if (first && sel == null && wide() && groups.length) {
    select(groups[0].texts[0]);
    autoSel = true;
  } else {
    read();
    zoom();
  }
}

/** A row steps through its own texts, one per activation. */
function activateGroup(n: number) {
  const g = groups[n];
  if (!g) return;
  if (!diffOn) setDiff(true, false);
  const at = sel == null ? -1 : g.texts.indexOf(sel);
  select(g.texts[(at + 1) % g.texts.length], true);
}

/* ── Showing a run ───────────────────────────────────────────────────────────────────────────── */
/** A screenshot on the stage at full width, its thumbnail showing until it loads. */
function stageShot(id: string, path: string, h: number, alt: string, overlay: string) {
  const placeholder = `background-image:url(${esc(path)}.thumb.webp)`;
  const img = `<img id="${id}" src="${esc(path)}.webp" width="1280" height="${h}" alt="${esc(alt)}" decoding="async" style="${placeholder}">`;
  return `<div class="shot">${img}${overlay}</div>`;
}
/** A screenshot in the close-up. */
const zoomImg = (path: string, h: number) =>
  `<img src="${esc(path)}.webp" width="1280" height="${h}" alt="" decoding="async">`;

function show(r: Run) {
  cur = r;
  texts = [];
  sel = null;
  autoSel = false;
  groups = [];
  setView("run");
  const i = sorted.indexOf(r);
  $("#insp-pos", dlg).textContent = position(r);
  $("#insp-pos2", dlg).textContent =
    `${setupLabel(r.setup)} · ${modelLabel(r.model)} · run ${r.rep} of ${facts.runsPerCell}`;
  $("#insp-id", dlg).textContent = r.id;
  for (const b of $$<HTMLButtonElement>("[data-step]", dlg))
    b.disabled = b.dataset.step === "-1" ? i === 0 : i === sorted.length - 1;

  const [, rh] = size(`runs/${r.id}`);
  const [, dh] = size(`tasks/${r.task}`);
  const cmp = $("#insp-cmp", dlg);
  const runShot = stageShot("insp-run", r.img, rh, `${runName(r)}: what the agent built`, "");
  const designShot = stageShot(
    "insp-design",
    facts.taskImg[r.task],
    dh,
    `The ${taskLabel(r.task)} design`,
    designOverlay(dh),
  );
  cmp.innerHTML = `<div class="pane pane-run">${runShot}</div><div class="pane pane-design">${designShot}</div>`;
  // the close-up reuses the same files, so it costs no extra download
  zh = { design: dh, run: rh };
  placedFor = "";
  const [zd, zr] = $$<HTMLElement>("#insp-zoom .zoom-p", dlg);
  zd.innerHTML = zoomImg(facts.taskImg[r.task], dh);
  zr.innerHTML = zoomImg(r.img, rh);
  $("#insp-zoom", dlg).classList.remove("has");
  if (!reduced()) {
    cmp.classList.add("swap");
    requestAnimationFrame(() => requestAnimationFrame(() => cmp.classList.remove("swap")));
  }
  $("#insp-scroll", dlg).scrollTop = 0;
  const railEl = $("#insp-rail", dlg);
  railEl.innerHTML = rail(r);
  railEl.scrollTop = 0;
  $(".in-body", dlg).scrollTop = 0;

  const sw = $<HTMLButtonElement>("#insp-diff", dlg);
  sw.disabled = true;
  sw.setAttribute("aria-checked", "false");
  $("#insp-diff-note", dlg).textContent = "";
  dlg.classList.remove("diff-on");
  read();
  loadMarks(r.id).then((marks) => {
    if (cur !== r) return;
    texts = differing(marks);
    sw.disabled = texts.length === 0;
    $("#insp-diff-note", dlg).textContent = texts.length
      ? ""
      : stateOf(r) === "code"
        ? "It matches the design. The failure is in the code."
        : "No differences recorded";
    if (!texts.length) return;
    groups = groupDiffs(texts);
    listDiffs();
    $(".pane-run .shot", dlg).insertAdjacentHTML("beforeend", runOverlay(texts, rh));
    // one frame later, so the outlines fade in rather than appear
    requestAnimationFrame(() => cur === r && setDiff(stateOf(r) === "look"));
  });
}

const vt = () =>
  !reduced() && (document as VTDocument).startViewTransition ? (document as VTDocument) : null;

/** Opens the inspector on a run. `push` adds a history entry, so Back closes it. */
export function openRun(id: string, from: HTMLElement | null = null, push = true) {
  const r = byId.get(id);
  if (!r) return false;
  if (push && location.hash !== `#/run/${id}`) history.pushState({ insp: true }, "", `#/run/${id}`);
  if (dlg.open) {
    if (cur !== r) show(r);
    return true;
  }
  opener = from;
  openedId = id;
  const open = () => {
    show(r);
    dlg.showModal();
    dlg.focus();
  };
  const thumbImg = from?.querySelector<HTMLImageElement>("img") ?? null;
  const doc = vt();
  const clear = () => {
    const el = dlg.querySelector<HTMLElement>("#insp-run");
    if (el) el.style.viewTransitionName = "";
  };
  if (doc && thumbImg) {
    thumbImg.style.viewTransitionName = "shot";
    const t = doc.startViewTransition!(() => {
      thumbImg.style.viewTransitionName = "";
      open();
      $("#insp-run", dlg).style.viewTransitionName = "shot";
    });
    settle(t, clear);
  } else {
    dlg.classList.add("fade");
    open();
  }
  return true;
}

/** Closes the inspector and returns focus. `fromHistory` is set when Back has already changed the URL. */
export function closeRun(fromHistory = false) {
  if (!cur) return;
  const r = cur;
  cur = null;
  let target: HTMLElement | null = opener?.isConnected && r.id === openedId ? opener : null;
  if (!target) {
    selectTask(r.task);
    target = opener
      ? document.querySelector<HTMLElement>(`#gal-rows .t[data-run="${r.id}"]:not(.dim)`)
      : null;
    target ??= document.getElementById(`tab-${currentTask()}`);
  }
  const close = () => {
    if (dlg.open) dlg.close();
    dlg.classList.remove("fade");
    target?.focus();
  };
  const runImg = dlg.querySelector<HTMLElement>("#insp-run");
  const thumbImg = target?.matches(".t") ? target.querySelector<HTMLElement>("img") : null;
  const doc = vt();
  const clear = () => {
    if (thumbImg) thumbImg.style.viewTransitionName = "";
  };
  if (doc && runImg && thumbImg && dlg.open) {
    runImg.style.viewTransitionName = "shot";
    const t = doc.startViewTransition!(() => {
      runImg.style.viewTransitionName = "";
      close();
      thumbImg.style.viewTransitionName = "shot";
    });
    settle(t, clear);
  } else close();
  opener = null;
  if (fromHistory) return;
  if (history.state?.insp) history.back();
  else history.replaceState(null, "", `#/runs/${r.task}`);
}

export const inspectorOpen = () => !!cur;

function step(d: number) {
  if (!cur) return;
  const next = sorted[sorted.indexOf(cur) + d];
  if (!next) return;
  history.replaceState(history.state, "", `#/run/${next.id}`);
  show(next);
}
function stepSetup(d: number) {
  if (!cur) return;
  const s = SETUPS[SETUPS.indexOf(cur.setup) + d];
  const next =
    s &&
    sorted.find(
      (r) => r.task === cur!.task && r.setup === s && r.model === cur!.model && r.rep === cur!.rep,
    );
  if (!next) return;
  history.replaceState(history.state, "", `#/run/${next.id}`);
  show(next);
}

/** The dialog's fixed frame. show() fills it in for each run. */
function frame() {
  const stepBtn = (d: number, label: string) =>
    `<button class="ib" type="button" data-step="${d}" aria-label="${label}">${icon(d < 0 ? "prev" : "next")}</button>`;
  const prev = stepBtn(-1, "Previous run");
  const next = stepBtn(1, "Next run");
  const close = `<button class="ib" type="button" data-close aria-label="Close">${icon("close")}</button>`;
  const views =
    `<button class="vw-b" type="button" data-view="design" aria-pressed="false">Design</button>` +
    `<button class="vw-b" type="button" data-view="run" aria-pressed="true">Run</button>`;
  return `
  <div class="in">
    <header class="in-hd">
      <div class="in-where"><h2 class="small" id="insp-pos"></h2><code id="insp-id"></code></div>
      <div class="in-nav">${prev}${next}${close}</div>
    </header>
    <div class="in-body">
      <div class="in-main">
        <div class="in-bar">
          ${switchButton("insp-diff", "Show differences", " disabled")}
          <span class="small" id="insp-diff-note"></span>
          <div class="vw" role="group" aria-label="Image shown">${views}</div>
        </div>
        <div class="stage" id="insp-stage">
          <div class="labs small" aria-hidden="true"><span>Design</span><span>Run</span></div>
          <div class="scroll" id="insp-scroll" tabindex="0" role="group" aria-label="The design and the run"><div class="cmp" id="insp-cmp"></div></div>
        </div>
        <div class="zoom" id="insp-zoom" aria-hidden="true">
          <span class="zoom-l small">Design, close up</span><span class="zoom-l small">Run, close up · <span id="insp-zoom-k"></span></span>
          <div class="zoom-c zoom-design"><div class="zoom-p"></div><span class="zoom-o"></span></div>
          <div class="zoom-c zoom-run"><div class="zoom-p"></div><span class="zoom-o"></span></div>
          <p class="zoom-e small">Select a difference to see it close up.</p>
        </div>
        <p class="in-read small" id="insp-read" aria-live="polite"></p>
      </div>
      <aside class="in-rail" id="insp-rail" aria-label="Why this run passed or failed"></aside>
    </div>
    <footer class="in-foot">${prev}<span class="small" id="insp-pos2" aria-hidden="true"></span>${next}</footer>
  </div>`;
}

export function initInspector() {
  dlg = $<HTMLDialogElement>("#insp");
  dlg.innerHTML = frame();

  dlg.addEventListener("click", (e) => {
    const t = e.target as Element;
    const stepEl = t.closest<HTMLElement>("[data-step]");
    if (stepEl) return step(Number(stepEl.dataset.step));
    if (t.closest("[data-close]")) return closeRun();
    if (t.closest("#insp-diff")) return setDiff(!diffOn);
    const view = t.closest<HTMLElement>(".vw-b");
    if (view) return setView(view.dataset.view as "run" | "design");
    const row = t.closest<HTMLElement>("[data-group]");
    if (row) return activateGroup(Number(row.dataset.group));
    const g = t.closest<SVGGElement>(".mk-g");
    if (g) {
      const i = Number(g.dataset.i);
      return select(sel === i ? null : i);
    }
  });
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    if (sel != null && !autoSel) select(null);
    else closeRun();
  });
  new ResizeObserver(() => cur && zoom()).observe($("#insp-zoom", dlg));
  // a close the browser made itself (a second Escape); skipped if the dialog has been reopened since
  dlg.addEventListener("close", () => {
    if (!dlg.open) closeRun();
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !t.matches("#insp-scroll")) {
      e.preventDefault();
      stepSetup(e.key === "ArrowUp" ? -1 : 1);
    }
  });

  // On a phone or tablet a sideways swipe on the image steps through the runs.
  const stage = $("#insp-scroll", dlg);
  let from: [number, number] | null = null;
  stage.addEventListener(
    "touchstart",
    (e) => (from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null),
    { passive: true },
  );
  stage.addEventListener("touchend", (e) => {
    if (!from || !narrow()) return;
    const dx = e.changedTouches[0].clientX - from[0];
    const dy = e.changedTouches[0].clientY - from[1];
    from = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1);
  });
}
