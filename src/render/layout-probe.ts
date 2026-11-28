import type { Box, Layout, TextBox } from "./types.js";

/**
 * Runs inside the rendered page (Playwright serialises it), so it must not reference anything
 * outside its own body. Records the layout fingerprint the fidelity score compares: visible text
 * with geometry and typography, SDS component classes, and image boxes.
 */
export function probeLayout(classRootsPattern: string): Layout {
  const root = document.getElementById("root")!;
  const texts: TextBox[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const t = (node.textContent ?? "").replace(/\s+/g, " ").trim();
    if (t.length < 2) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    // only text that is actually visible at its own position: drops collapsed, clipped and hidden text
    const parent = node.parentElement!;
    const visible = parent.checkVisibility({
      checkOpacity: true,
      checkVisibilityCSS: true,
      contentVisibilityAuto: true,
    });
    if (!visible) continue;
    let clipped = false;
    for (let e: HTMLElement | null = parent; e && e !== document.body; e = e.parentElement) {
      if (e.hidden || e.getAttribute("aria-hidden") === "true" || e.hasAttribute("inert")) {
        clipped = true;
        break;
      }
      const st = getComputedStyle(e);
      if (
        st.overflow !== "visible" ||
        st.overflowY !== "visible" ||
        st.contentVisibility === "hidden"
      ) {
        const er = e.getBoundingClientRect();
        const inside = Math.min(r.bottom, er.bottom) - Math.max(r.top, er.top);
        if (inside < r.height / 2 || er.height < 1) {
          clipped = true;
          break;
        }
      }
    }
    if (clipped) continue;
    const cs = getComputedStyle(parent);
    texts.push({
      t,
      x: Math.round(r.left),
      y: Math.round(r.top + scrollY),
      w: Math.round(r.width),
      h: Math.round(r.height),
      fs: cs.fontSize,
      fw: cs.fontWeight,
      c: cs.color,
    });
  }
  const classRoots = new RegExp(classRootsPattern);
  const classes: string[] = [];
  root.querySelectorAll("[class]").forEach((el) =>
    el.classList.forEach((c) => {
      if (classRoots.test(c)) classes.push(c);
    }),
  );
  const images: Box[] = [...root.querySelectorAll("img, [role=img], .image")]
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.left),
        y: Math.round(r.top + scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      };
    })
    .filter((b) => b.w > 0 && b.h > 0);
  return { texts, classes, images, docHeight: document.documentElement.scrollHeight };
}
