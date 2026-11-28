import { $, byId, esc, finePointer, issueHtml } from "./lib";
import type { Run } from "./types";

/** What the preview shows: the larger thumbnail, the run ID and the first reason the run failed. */
function previewHtml(r: Run) {
  const why = r.pass
    ? "Passed all four checks"
    : r.issues[0]
      ? issueHtml(r, r.issues[0])
      : "Failed";
  return (
    `<img src="${esc(r.img)}.thumb.webp" width="640" height="400" alt="">` +
    `<p><code>${esc(r.id)}</code></p><p class="small">${why}</p>`
  );
}

/**
 * The hover preview: a larger thumbnail, the run ID and one line on why it passed or failed. It is an extra
 * for fine pointers and keyboard focus; the same facts are in the inspector.
 */
export function initPreview() {
  const pv = $("#pv");
  let shown: HTMLElement | null = null;
  let timer = 0;
  let byFocus = false;
  const hide = () => {
    clearTimeout(timer);
    shown?.classList.remove("hot");
    shown = null;
    pv.classList.remove("on");
  };
  const place = (el: HTMLElement) => {
    const own = el.getBoundingClientRect();
    // a chart cell is one of two in a column: the preview clears the whole band, and the count beside it
    const band = el.closest(".cells")?.getBoundingClientRect();
    const a = band ? new DOMRect(own.left, band.top, own.width, band.height) : own;
    const w = pv.offsetWidth;
    const h = pv.offsetHeight;
    const gap = 12;
    // under the thumbnail or cell, so the row being read and its neighbours stay visible; beside it as a last resort
    const below = a.bottom + gap + h <= innerHeight - 8;
    const above = a.top - gap - h >= 8;
    let x = Math.max(8, Math.min(innerWidth - w - 8, a.left + a.width / 2 - w / 2));
    let y = below ? a.bottom + gap : a.top - gap - h;
    if (!below && !above) {
      x = a.right + gap + w <= innerWidth - 8 ? a.right + gap : a.left - gap - w;
      y = Math.max(8, Math.min(innerHeight - h - 8, a.top + a.height / 2 - h / 2));
    }
    pv.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  };
  const show = (el: HTMLElement, focus = false) => {
    const r = byId.get(el.dataset.run ?? "");
    if (!r || el === shown) return;
    hide();
    shown = el;
    byFocus = focus;
    el.classList.add("hot");
    timer = window.setTimeout(() => {
      pv.innerHTML = previewHtml(r);
      place(el);
      pv.classList.add("on");
    }, 120);
  };
  const target = (e: Event) =>
    (e.target as Element).closest?.<HTMLElement>(".t[data-run], .chart .c[data-run]") ?? null;
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !finePointer()) return;
    const el = target(e);
    if (el) show(el);
    else if (!document.activeElement?.matches(".t:focus-visible")) hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = target(e);
    if (el?.matches(".t:focus-visible")) show(el, true);
    else hide();
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("pointerdown", hide);
  // focusing a thumbnail can scroll it into view; the preview then follows instead of closing
  addEventListener("scroll", () => (shown && byFocus ? place(shown) : hide()), {
    passive: true,
    capture: true,
  });
}
