import {
  $,
  $$,
  MODELS,
  SETUPS,
  TASKS,
  cell,
  esc,
  facts,
  modelLabel,
  passes,
  rovingGrid,
  setupLabel,
  stateOf,
  switchButton,
  taskLabel,
  thumb,
  where,
} from "./lib";
import type { Model, Run, Setup } from "./types";

let current = "PricingGrid";
let failedOnly = false;
let grid: { reset: (keep?: string) => void };

export const currentTask = () => current;

/** A design page's thumbnail. */
const designThumb = (task: string) =>
  `<img src="${facts.taskImg[task]}.thumb.webp" width="640" height="400" alt="" decoding="async" loading="lazy">`;
/** "n of total passed"; the word "passed" is dropped where the row is narrow. */
const passedOf = (n: number, total: number) =>
  `<span class="small">${n} of ${total}<span class="wide"> passed</span></span>`;

/** One model's runs in a setup row: the model's name, then its thumbnails. */
const modelGroup = (m: Model, rs: Run[], repeat: boolean) =>
  `<div class="grp"><span class="grp-l small"${repeat ? " data-repeat" : ""}>${modelLabel(m)}</span>` +
  `<div class="grp-t">${rs.map(thumb).join("")}</div></div>`;

function rows(task: string) {
  return SETUPS.map((s, si) => {
    const rs = where({ task, setup: s });
    const ofModel = (m: Model) => rs.filter((r) => r.model === m);
    const cells = (m: Model) => ofModel(m).map((r) => cell(stateOf(r)));
    const mini = MODELS.map((m) => `<span>${cells(m).join("")}</span>`).join("");
    const groups = MODELS.map((m) => modelGroup(m, ofModel(m), si > 0)).join("");
    const heading =
      `<span class="rn">${esc(setupLabel(s))}</span>` +
      `<span class="mini" aria-hidden="true">${mini}</span>` +
      passedOf(passes(rs), rs.length);
    return `<section class="grow" data-setup="${s}" aria-labelledby="row-${s}">
      <h3 class="grow-h" id="row-${s}" tabindex="-1">${heading}</h3>
      <div class="grow-s" data-grow>${groups}</div>
    </section>`;
  }).join("");
}

/** The design beside the rows: its thumbnail, and a link to the full-size image. */
function side(task: string) {
  const full = `${facts.taskImg[task]}.webp`;
  const shot =
    `<a class="shot" href="${full}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">` +
    `${designThumb(task)}</a>`;
  const hint = `<span class="vh"> (the ${taskLabel(task)} design, in a new tab)</span>`;
  const openLink = `<a href="${full}" target="_blank" rel="noopener">Open full size${hint}</a>`;
  return `${shot}
    <p class="small">The design · ${openLink}</p>`;
}

/** The tab for one design page: its thumbnail, its name and how many of its runs passed. */
function taskTab(task: string, total: number) {
  return (
    `<button class="tab" type="button" role="tab" id="tab-${task}" data-task="${task}" aria-selected="false" aria-controls="gal-panel" tabindex="-1">` +
    `${designThumb(task)}<span class="rn">${taskLabel(task)}</span>` +
    `${passedOf(passes(where({ task })), total)}</button>`
  );
}

function applyFilter() {
  for (const t of $$("#gal-rows .t"))
    t.classList.toggle("dim", failedOnly && t.querySelector(".c.p") !== null);
}

/** Shows one design page's forty runs. Only these forty thumbnails are in the DOM. */
export function selectTask(task: string, opts: { focus?: boolean; fade?: boolean } = {}) {
  if (!TASKS.includes(task)) return false;
  const changed = task !== current || !$("#gal-rows").childElementCount;
  current = task;
  for (const tab of $$<HTMLButtonElement>("#gal-tabs [role=tab]")) {
    const on = tab.dataset.task === task;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on) {
      $("#gal-panel").setAttribute("aria-labelledby", tab.id);
      const list = tab.parentElement!;
      // on a phone the selected chip sits mid-row, so the chips cut off at both edges show there are more
      const left = tab.offsetLeft - list.offsetLeft;
      if (list.scrollWidth > list.clientWidth)
        list.scrollLeft = Math.max(0, left - (list.clientWidth - tab.offsetWidth) / 2);
      if (opts.focus) tab.focus({ preventScroll: true });
    }
  }
  if (changed) {
    const panel = $("#gal-panel");
    $("#gal-design").innerHTML = side(task);
    $("#gal-rows").innerHTML = rows(task);
    applyFilter();
    grid.reset();
    if (opts.fade) {
      panel.classList.toggle("fade", false);
      void panel.offsetWidth;
      panel.classList.toggle("fade", true);
    }
  }
  return true;
}

export function initGallery() {
  const el = $("#gallery");
  const total = facts.runsPerCell * MODELS.length * SETUPS.length;
  const tabHtml = TASKS.map((t) => taskTab(t, total)).join("");
  el.innerHTML = `
    <div class="tabs" id="gal-tabs" role="tablist" aria-label="Design pages">${tabHtml}</div>
    <div class="gal-panel" id="gal-panel" role="tabpanel">
      <div class="gal-side">
        <div id="gal-design" class="gal-design"></div>
        ${switchButton("failed-only", "Failed only")}
      </div>
      <div class="gal-rows" id="gal-rows"></div>
    </div>`;
  grid = rovingGrid($("#gal-rows"), "[data-grow]");

  const tabs = $("#gal-tabs");
  const pick = (task: string, focus = false) => {
    if (task === current) return;
    selectTask(task, { focus, fade: true });
    history.replaceState(history.state, "", `#/runs/${task}`);
  };
  tabs.addEventListener("click", (e) => {
    const tab = (e.target as Element).closest<HTMLElement>("[role=tab]");
    if (tab) pick(tab.dataset.task!);
  });
  tabs.addEventListener("keydown", (e) => {
    const i = TASKS.indexOf(current);
    const to =
      e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowLeft"
          ? i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? TASKS.length - 1
              : -1;
    if (to < 0 || to >= TASKS.length || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    pick(TASKS[to], true);
  });

  const sw = $("#failed-only");
  sw.addEventListener("click", () => {
    failedOnly = !failedOnly;
    sw.setAttribute("aria-checked", String(failedOnly));
    applyFilter();
    grid.reset();
  });
  selectTask(current);
}

/** Moves to a setup's row in the gallery and puts focus on its heading. */
export function focusSetup(setup: Setup) {
  const h = document.getElementById(`row-${setup}`);
  if (!h) return false;
  h.scrollIntoView({ block: "center" });
  h.focus({ preventScroll: true });
  return true;
}
