import "./styles.css";
import { $, SETUPS, byId, finePointer, reduced, rovingGrid } from "./lib";
import { footer, hero, page, tagCrops } from "./sections";
import { focusSetup, initGallery, selectTask } from "./gallery";
import { closeRun, initInspector, inspectorOpen, openRun } from "./inspector";
import { initPreview } from "./preview";
import type { Setup } from "./types";

/* Colour scheme: follows the system until the reader chooses, then remembers the choice. */
function initTheme() {
  const btn = $<HTMLButtonElement>("#theme");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const current = () => root.dataset.theme ?? (system.matches ? "dark" : "light");
  const paint = () => {
    const dark = current() === "dark";
    btn.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} theme`);
    btn.setAttribute("aria-pressed", String(dark));
  };
  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("ds-fidelity-theme", next);
    } catch {
      /* private mode: the choice lasts for this visit */
    }
    paint();
  });
  system.addEventListener("change", paint);
  btn.hidden = false;
  paint();
}

/* Hash routes. Plain anchors (#why, #runs) are left to the browser. */
function route() {
  const h = location.hash;
  if (!h.startsWith("#/")) return closeRun(true);
  const [, kind, arg = ""] = h.split("/").map(decodeURIComponent);
  if (kind === "run" && byId.has(arg)) {
    if (!inspectorOpen()) selectTask(byId.get(arg)!.task);
    openRun(arg, null, false);
    return;
  }
  closeRun(true);
  if (kind === "runs" && selectTask(arg)) return $("#runs").scrollIntoView();
  if (kind === "setup" && SETUPS.includes(arg as Setup) && focusSetup(arg as Setup)) return;
  history.replaceState(null, "", "#top");
  scrollTo(0, 0);
}

/* The one signature moment: the passed cells of the first chart fill once. */
function fillHero() {
  const chart = $("#chart-hero");
  if (reduced() || document.visibilityState !== "visible" || location.hash.startsWith("#/run/"))
    return;
  chart.classList.add("wait");
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    chart.classList.replace("wait", "fill");
  };
  document.fonts.ready.then(start);
  setTimeout(start, 300);
}

initTheme();
$("#hero").innerHTML = hero();
fillHero();
$("#app").innerHTML = page();
$("#foot").innerHTML = footer();
initGallery();
rovingGrid($("#ex-grid"), "[data-grow]");
tagCrops();
initInspector();
initPreview();

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const el = e.target as Element;
  if (el.closest("#insp")) return;
  // A cell is a pointer shortcut to its run; on touch the tap goes to the row link instead.
  const cell = el.closest<HTMLElement>(".chart .c[data-run]");
  if (cell && finePointer()) {
    e.preventDefault();
    return void openRun(cell.dataset.run!, cell.closest<HTMLElement>("a"));
  }
  const run = el.closest<HTMLElement>("a[data-run]");
  if (run) {
    e.preventDefault();
    return void openRun(run.dataset.run!, run);
  }
  const link = el.closest<HTMLAnchorElement>('a[href^="#/"]');
  if (link) {
    e.preventDefault();
    const hash = link.getAttribute("href")!;
    if (location.hash !== hash) history.pushState(null, "", hash);
    route();
  }
});
addEventListener("popstate", route);
if (location.hash.startsWith("#/")) route();
else if (location.hash.length > 1)
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
