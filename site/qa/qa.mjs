// QA for the results site. Serves dist/ under /ds-fidelity/ (as GitHub Pages will), saves screenshots to
// qa/shots/, and checks: every viewport in both colour schemes, the first screen, the numbers on the page
// against the data, type and colour, the gallery, the inspector, keyboard and touch, accessibility (axe),
// reduced motion, and the size budgets. Prints one line per check and exits with 1 if any check fails.
// Uses Playwright's Chromium if it is installed, otherwise the system Chrome.
//
//   npm run build && npm run qa            everything
//   node qa/qa.mjs --quick                 checks plus a small set of screenshots
import http from "node:http";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { mkdirSync, readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const SITE = path.resolve(import.meta.dirname, "..");
const DIST = path.join(SITE, "dist");
const SHOTS = path.join(SITE, "qa", "shots");

const QUICK = process.argv.includes("--quick");
const BASE = "/ds-fidelity/";
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

if (!existsSync(path.join(DIST, "index.html"))) {
  console.error("dist/ is missing. Run `npm run build` first.");
  process.exit(2);
}
mkdirSync(SHOTS, { recursive: true });

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (!url.pathname.startsWith(BASE)) return void res.writeHead(404).end("outside base");
  let file = path.join(DIST, decodeURIComponent(url.pathname.slice(BASE.length)) || "index.html");
  if (!file.startsWith(DIST)) return void res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file)) return void res.writeHead(404).end("not found");
  res.writeHead(200, {
    "content-type": MIME[path.extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const ORIGIN = `http://127.0.0.1:${server.address().port}${BASE}`;

const facts = JSON.parse(readFileSync(path.join(DIST, "data/facts.json"), "utf8"));
const runs = JSON.parse(readFileSync(path.join(DIST, "data/runs.json"), "utf8")).runs;
const THRESHOLD = Number(/(\d\.\d+)/.exec(facts.passRule[2])[1]);
const SETUPS = facts.setups;
const LABELS = SETUPS.map((s) => facts.setupLabels[s]);
const stateOf = (r) =>
  r.pass
    ? "pass"
    : !r.builds
      ? "build"
      : r.fidelity.score < THRESHOLD
        ? "look"
        : !r.clean
          ? "code"
          : "a11y";
const taskLabel = (t) => {
  const w = t.replace(/([a-z])([A-Z])/g, "$1 $2");
  return /^[A-Z]{2}/.test(w) ? w : w[0] + w.slice(1).toLowerCase();
};
const order = (r) =>
  facts.tasks.indexOf(r.task) * 1000 +
  SETUPS.indexOf(r.setup) * 100 +
  (r.model === "sonnet" ? 0 : 10) +
  r.rep;
const sorted = [...runs].sort((a, b) => order(a) - order(b));

const results = [];
const problems = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  if (!pass) problems.push(`${name}${detail ? `: ${detail}` : ""}`);
  console.log(`${pass ? "  ok  " : " FAIL "} ${name}${detail ? `  (${detail})` : ""}`);
};
const eq = (name, got, want) => ok(name, String(got) === String(want), `got ${got}, want ${want}`);

const VIEWPORTS = [
  [360, 640, true],
  [390, 844, true],
  [844, 390, true],
  [768, 1024, true],
  [1024, 768, false],
  [1440, 900, false],
  [1920, 1080, false],
  [2560, 1440, false],
];
const SCHEMES = ["light", "dark"];

// Playwright's own Chromium if it is installed, otherwise the system Chrome.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

/** A page that records console errors, failed requests and requests that leave the origin. */
async function open(opts, hash = "") {
  const ctx = await browser.newContext({
    viewport: { width: opts.w, height: opts.h },
    colorScheme: opts.scheme ?? "light",
    reducedMotion: opts.reduced ? "reduce" : "no-preference",
    hasTouch: !!opts.touch,
    isMobile: !!opts.touch,
    deviceScaleFactor: opts.dpr ?? 1,
  });
  const page = await ctx.newPage();
  const errors = [];
  const foreign = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) =>
    errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`),
  );
  page.on("response", (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`));
  page.on(
    "request",
    (r) => !r.url().startsWith(ORIGIN) && !r.url().startsWith("data:") && foreign.push(r.url()),
  );
  if (opts.early) await page.addInitScript(opts.early);
  await page.goto(ORIGIN + hash, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errors, foreign };
}

/** Scrolls through the page so lazy images load. */
async function settle(page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    const step = innerHeight * 0.8;
    for (let y = 0; y < root.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
    await Promise.all(
      [...document.images].map((i) =>
        i.complete
          ? null
          : new Promise((r) => ((i.onload = r), (i.onerror = r), setTimeout(r, 1500))),
      ),
    );
    root.style.scrollBehavior = "";
  });
  await page.waitForTimeout(600);
}

async function fullShot(page, name) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const width = page.viewportSize().width;
  const MAX = 14000;
  if (height <= MAX)
    return void (await page.screenshot({
      path: path.join(SHOTS, `${name}-full.png`),
      fullPage: true,
    }));
  for (let y = 0, i = 1; y < height; y += MAX, i++) {
    await page.screenshot({
      path: path.join(SHOTS, `${name}-full-${i}.png`),
      fullPage: true,
      clip: { x: 0, y, width, height: Math.min(MAX, height - y) },
    });
  }
}

/** Elements that stick out of the viewport sideways and are not inside a scroller. */
const overflow = (page) =>
  page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    if (document.documentElement.scrollWidth > vw || innerWidth > vw + 20)
      out.push(
        `document scrollWidth ${document.documentElement.scrollWidth}, innerWidth ${innerWidth} > ${vw}`,
      );
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest(".vh, .skip, .pv, dialog:not([open]), [hidden], svg")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || (r.right <= vw + 0.5 && r.left >= -0.5)) continue;
      let scroller = false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") scroller = true;
      }
      const own = getComputedStyle(el).overflowX;
      if (!scroller && own !== "auto" && own !== "scroll")
        out.push(
          `${el.tagName.toLowerCase()}.${el.className} [${Math.round(r.left)}, ${Math.round(r.right)}]`,
        );
    }
    return out.slice(0, 6);
  });

async function axe(page, name, include) {
  let b = new AxeBuilder({ page });
  if (include) b = b.include(include);
  const { violations } = await b.analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  ok(
    `axe ${name}: no serious or critical violations`,
    bad.length === 0,
    bad
      .map(
        (v) =>
          `${v.id} ×${v.nodes.length} ${v.nodes[0].target} ${v.nodes[0].failureSummary.replace(/\s+/g, " ").slice(0, 160)}`,
      )
      .join("; "),
  );
  const minor = violations.filter((v) => !bad.includes(v));
  ok(
    `axe ${name}: no violations of any level`,
    minor.length === 0,
    minor.map((v) => `${v.id} ×${v.nodes.length} ${v.nodes[0].target}`).join("; "),
  );
}

const inView = (page, sel) =>
  page.evaluate((s) => {
    const els = [...document.querySelectorAll(s)];
    return (
      els.length > 0 &&
      els.every((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.bottom <= document.documentElement.clientHeight &&
          r.left >= 0 &&
          r.right <= document.documentElement.clientWidth
        );
      })
    );
  }, sel);

/* ── 1. Every viewport, both schemes: screenshots, console, requests, overflow, length ─────────── */
console.log("\nViewports");
for (const [w, h, touch] of VIEWPORTS) {
  for (const scheme of SCHEMES) {
    if (QUICK && !((w === 1440 || w === 390) && scheme === "light")) continue;
    const name = `page-${w}x${h}-${scheme}`;
    const { ctx, page, errors, foreign } = await open({ w, h, scheme, touch });
    await page.waitForTimeout(1300); // the hero cells fill once
    await page.screenshot({ path: path.join(SHOTS, `${name}-fold.png`) });
    await settle(page);
    await fullShot(page, name);
    const over = await overflow(page);
    ok(`${name}: no horizontal overflow`, over.length === 0, over.join(" | "));
    const pre = await page.evaluate(() =>
      [...document.querySelectorAll("#why pre")]
        .filter((p) => p.scrollWidth > p.clientWidth || p.scrollHeight > p.clientHeight)
        .map((p) => `${p.getAttribute("aria-label")} ${p.scrollWidth}>${p.clientWidth}`),
    );
    ok(
      `${name}: no code excerpt is cut off or scrolls`,
      pre.length === 0 && (await page.locator("#why pre").count()) === 3,
      pre.join(" | "),
    );
    const paras = await page.evaluate(() => {
      const ps = [...document.querySelectorAll("#why .para")].map((x) => x.getBoundingClientRect());
      const text = [...document.querySelectorAll("#why .para p")].map((x) =>
        Math.round(x.getBoundingClientRect().top),
      );
      const wrap = document.querySelector("#why").getBoundingClientRect();
      return {
        n: ps.length,
        row: new Set(ps.map((b) => Math.round(b.top))).size === 1,
        textRow: new Set(text).size === 1,
        right: Math.round(wrap.right - ps.at(-1).right),
      };
    });
    ok(
      `${name}: the three mechanism findings ${w >= 900 ? "sit in one row across the full width, paragraphs starting on one line" : "stack in one column"}`,
      paras.n === 3 && (w >= 900 ? paras.row && paras.textRow && paras.right === 0 : !paras.row),
      JSON.stringify(paras),
    );
    ok(
      `${name}: no console errors or failed requests`,
      errors.length === 0,
      errors.slice(0, 3).join(" | "),
    );
    ok(
      `${name}: no request leaves the origin`,
      foreign.length === 0,
      foreign.slice(0, 2).join(" | "),
    );
    if (w === 1440 || w === 390) {
      const len = await page.evaluate(() => document.documentElement.scrollHeight);
      ok(`${name}: page length within the limit`, len <= (w === 1440 ? 7000 : 11000), `${len}px`);
      for (const id of ["top", "example", "why", "runs", "method"]) {
        if (scheme === "dark" && id !== "why" && id !== "runs") continue;
        await page
          .locator(`#${id}`)
          .screenshot({ path: path.join(SHOTS, `section-${id}-${w}-${scheme}.png`) })
          .catch(() => {});
      }
      await axe(page, name);
    }
    if (w === 768 || w === 1024)
      await page
        .locator("#runs")
        .screenshot({ path: path.join(SHOTS, `section-runs-${w}-${scheme}.png`) })
        .catch(() => {});
    if (scheme === "dark") {
      const dark = await page.evaluate(() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        filters: [...document.images].filter(
          (i) => getComputedStyle(i).filter !== "none" || getComputedStyle(i).opacity !== "1",
        ).length,
      }));
      eq(`${name}: dark ground token`, dark.bg, "rgb(15, 17, 16)");
      eq(`${name}: screenshots are not dimmed or filtered`, dark.filters, 0);
    }
    await ctx.close();
  }
}

/* ── 2. The first ten seconds ──────────────────────────────────────────────────────────────────── */
console.log("\nFirst screen");
for (const [w, h, touch] of [
  [1440, 900, false],
  [390, 844, true],
  [360, 640, true],
]) {
  const { ctx, page } = await open({ w, h, touch });
  const early = await page.evaluate(() => ({
    counts: [...document.querySelectorAll("#chart-hero .count")].map((e) => e.textContent),
    cls: document.querySelector("#chart-hero").className,
  }));
  eq(
    `${w}×${h}: the four counts are final before the fill has finished`,
    early.counts.join(","),
    SETUPS.map((s) => facts.pooled[s].pass).join(","),
  );
  ok(`${w}×${h}: the fill is running (not a count-up)`, /wait|fill/.test(early.cls), early.cls);
  ok(`${w}×${h}: the headline is on the first screen`, await inView(page, "h1"));
  ok(
    `${w}×${h}: all four counts are on the first screen`,
    await inView(page, "#chart-hero .count"),
  );
  await ctx.close();
}
{
  const { ctx, page } = await open({ w: 1440, h: 900 });
  await page.waitForTimeout(1300);
  const hero = await page.evaluate(() => {
    const css = (e, p) => getComputedStyle(e)[p];
    const root = getComputedStyle(document.documentElement);
    const probe = (v) => {
      const d = document.createElement("i");
      d.style.color = `var(${v})`;
      document.body.append(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    };
    const h1 = document.querySelector("h1");
    const q = document.querySelector(".question");
    const chart = document.querySelector("#chart-hero");
    const note = document.querySelector(".hero .note");
    return {
      root: !!root,
      h1: h1.textContent,
      qSize: parseFloat(css(q, "fontSize")),
      qBeforeH1: !!(q.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING),
      qText: q.textContent,
      fills: [...new Set([...chart.querySelectorAll(".c")].map((c) => css(c, "backgroundColor")))],
      allowed: [probe("--ink"), probe("--cell-empty")],
      accent: probe("--accent"),
      colours: [
        ...new Set(
          [...document.querySelectorAll(".hero *")].flatMap((e) => [
            css(e, "color"),
            css(e, "backgroundColor"),
            css(e, "borderTopColor"),
          ]),
        ),
      ],
      noteAfterChart: note.previousElementSibling?.classList.contains("hero-chart"),
      note: note.textContent,
      bottom: Math.round(document.querySelector(".byline").getBoundingClientRect().bottom),
      rows: [...chart.querySelectorAll(".row")].map((r) => [
        r.querySelector(".rn").firstChild.textContent,
        r.querySelectorAll(".c.p").length,
        r.querySelectorAll(".c").length,
        [...r.querySelectorAll(":scope > span:not([aria-hidden]) > span:not([aria-hidden])")]
          .map((x) => x.textContent)
          .join(" "),
        r.hasAttribute("aria-label"),
      ]),
      focusableCells: chart.querySelectorAll(".c[tabindex], .c[role]").length,
      cellsHidden: [...chart.querySelectorAll(".cells")].every(
        (c) => c.getAttribute("aria-hidden") === "true",
      ),
      cellRuns: [...chart.querySelectorAll(".row")].map((r) =>
        [...r.querySelectorAll(".c")].map((c) => c.dataset.run),
      ),
      columnMajor: (() => {
        const cs = chart.querySelectorAll(".row .c");
        const a = cs[0].getBoundingClientRect(),
          b = cs[1].getBoundingClientRect(),
          c = cs[2].getBoundingClientRect();
        return (
          Math.abs(a.left - b.left) < 1 &&
          b.top > a.top &&
          c.left > a.left &&
          Math.abs(c.top - a.top) < 1
        );
      })(),
    };
  });
  eq("the answer is the h1", hero.h1, "Let the agent look at its own work.");
  ok(
    "the question is one Small line above the h1",
    hero.qText === facts.title && hero.qBeforeH1 && hero.qSize <= 17,
    `${hero.qSize}px`,
  );
  ok(
    "hero cells use only ink and the empty fill",
    hero.fills.every((f) => hero.allowed.includes(f)),
    hero.fills.join(" / "),
  );
  ok("no accent colour anywhere in the hero", !hero.colours.includes(hero.accent));
  ok(
    "the pass rule and pooled p-value sit directly under the hero chart",
    hero.noteAfterChart &&
      hero.note.includes("A run passes only if") &&
      hero.note.includes(`p = ${facts.pValues.selfCheckVsRules.pooled}`),
    hero.note.slice(0, 50),
  );
  ok(
    "at 1440×900 the chart, note and byline end above the fold",
    hero.bottom < 900,
    `${hero.bottom}px`,
  );
  eq(
    "hero rows: setups in order with passed and total cells",
    JSON.stringify(hero.rows.map((r) => r.slice(0, 3))),
    JSON.stringify(
      SETUPS.map((s) => [facts.setupLabels[s], facts.pooled[s].pass, facts.pooled[s].n]),
    ),
  );
  ok(
    "hero row links are named with the numbers",
    hero.rows.every(
      (r, i) =>
        !r[4] &&
        r[3] ===
          `${LABELS[i]}: ${facts.pooled[SETUPS[i]].pass} of ${facts.pooled[SETUPS[i]].n} runs passed. Show these runs.`,
    ),
    hero.rows[2][3],
  );
  ok(
    "hero cells are hidden from assistive tech and not focusable",
    hero.cellsHidden && hero.focusableCells === 0,
  );
  ok("cells fill column by column, 30 by 2", hero.columnMajor);
  ok(
    "every hero cell is one specific run, each run once",
    SETUPS.every((s, i) => {
      const ids = hero.cellRuns[i];
      return (
        new Set(ids).size === 60 && ids.every((id) => runs.find((r) => r.id === id)?.setup === s)
      );
    }),
  );
  ok(
    "passed cells are that setup's passing runs",
    SETUPS.every((s, i) =>
      hero.cellRuns[i]
        .slice(0, facts.pooled[s].pass)
        .every((id) => runs.find((r) => r.id === id).pass),
    ),
  );
  // nothing moves once the fill has finished
  const a = await page.screenshot();
  await page.waitForTimeout(1500);
  const b = await page.screenshot();
  ok("after the hero fill nothing moves without input", a.equals(b));
  // tab stops to the end of the hero
  let stops = 0;
  for (; stops < 30; stops++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => !document.activeElement.closest("header, .hero, .skip"))) break;
  }
  ok("no more than 14 tab stops from the top to the end of the hero", stops <= 14, `${stops}`);
  await ctx.close();
}

/* ── 3. Numbers on the page match the data ─────────────────────────────────────────────────────── */
console.log("\nNumbers");
{
  const { ctx, page } = await open({ w: 1440, h: 900 });
  await settle(page);
  const dom = await page.evaluate(() => {
    const txt = (s, root = document) =>
      [...root.querySelectorAll(s)].map((e) => e.textContent.replace(/\s+/g, " ").trim());
    const table = (t) =>
      [...t.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => c.textContent.trim()));
    return {
      text: document.body.innerText.replace(/\s+/g, " "),
      sections: [...document.querySelectorAll("main > section, main > div > section")].map(
        (s) => s.id,
      ),
      h2: txt("main h2"),
      why: [...document.querySelectorAll("#chart-why .row")].map((r) => ({
        name: r.querySelector(".rn").firstChild.textContent,
        spoken: r.querySelector(".rn").textContent,
        p: r.querySelectorAll(".c.p").length,
        k: r.querySelectorAll(".cells .c.k").length,
        f: r.querySelectorAll(".cells .c.f").length,
        m: r.querySelectorAll(".cells .c.m").length,
        order: [...r.querySelectorAll(".cells .c")]
          .map((c) => c.className.replace("c ", ""))
          .join("")
          .replace(/(.)\1+/g, "$1"),
        tally: txt(".row-tally .key", r),
        passed: r.querySelector(".rd").textContent,
      })),
      legend: txt(".legend .key"),
      hiddenTables: [...document.querySelectorAll(".vh > table")].map(table),
      countEls: document.querySelectorAll(".count").length,
      strip: {
        p: document.querySelectorAll(".strip .cells .c.p").length,
        k: document.querySelectorAll(".strip .cells .c.k").length,
        m: document.querySelectorAll(".strip .cells .c.m").length,
        keys: txt(".strip .key"),
        interactive: document.querySelectorAll(".strip [data-run], .strip a, .strip button").length,
      },
      code: txt(".code pre"),
      codePaths: txt(".code-p"),
      codeLinks: [...document.querySelectorAll(".code-h a")].map((a) => a.getAttribute("href")),
      tables: [...document.querySelectorAll("table.tbl")].map(table),
      findings: document.querySelectorAll(".findings > .finding").length,
      findingShape: [...document.querySelectorAll(".findings > .finding")].map((f) =>
        [...f.children].map((c) => c.className.split(" ")[0]).join("+"),
      ),
      example: [...document.querySelectorAll(".ex-row")].map((r) => ({
        h: r.querySelector(".ex-h").textContent.replace(/\s+/g, " ").trim(),
        ids: [...r.querySelectorAll(".t")].map((t) => t.dataset.run),
      })),
      tabs: txt("#gal-tabs [role=tab]"),
      selected: document.querySelector("#gal-tabs [aria-selected=true]")?.dataset.task,
      caveats: txt(".caveats li"),
      caveatsOpen: !document.querySelector(".caveats").closest("details"),
      rule: txt(".rule li"),
      setups: [...document.querySelectorAll(".setups > div")].map((d) => [
        d.querySelector("dt").textContent,
        d.querySelector("dd").textContent,
      ]),
      designs: txt(".designs li"),
      crops: document.querySelectorAll("#tag-crops img").length,
      cropLink: document.querySelector("#tag-crops a")?.dataset.run,
      footer: [...document.querySelectorAll("#foot a")].map((a) => a.href),
      title: document.title,
      roleImg: document.querySelectorAll(".chart[role=img]").length,
    };
  });
  const pooled = SETUPS.map((s) => facts.pooled[s]);
  eq(
    "pooled passes in data are 18, 24, 46, 20",
    pooled.map((p) => p.pass).join(","),
    "18,24,46,20",
  );
  eq(
    "pooled passes recomputed from runs.json",
    SETUPS.map((s) => runs.filter((r) => r.setup === s && r.pass).length).join(","),
    pooled.map((p) => p.pass).join(","),
  );
  ok(
    "pass flag agrees with the four checks in every run",
    runs.every(
      (r) =>
        r.pass === (r.builds && r.clean && r.fidelity.score >= THRESHOLD && r.axe.run <= r.axe.ref),
    ),
  );
  eq("exactly five sections, in order", dom.sections.join(","), "top,example,why,runs,method");
  eq(
    "section headings",
    dom.h2.join(" | "),
    `One page, ten runs | Why it works, and where it cheats | All ${facts.totalRuns} runs | Method and limits`,
  );
  eq(
    "document title",
    dom.title,
    "ds-fidelity: what helps an AI coding agent build a design correctly",
  );
  const split = (s) => {
    const rs = runs.filter((r) => r.setup === s);
    const n = (x) => rs.filter((r) => stateOf(r) === x).length;
    return { p: n("pass"), k: n("code"), f: n("a11y"), m: n("look") };
  };
  eq(
    "why chart: cells per state per setup",
    JSON.stringify(dom.why.map((r) => ({ p: r.p, k: r.k, f: r.f, m: r.m }))),
    JSON.stringify(SETUPS.map(split)),
  );
  eq(
    "why chart in data: 18/14/0/28, 24/5/1/30, 46/13/0/1, 20/5/0/35",
    SETUPS.map((s) => Object.values(split(s)).join("/")).join(", "),
    "18/14/0/28, 24/5/1/30, 46/13/0/1, 20/5/0/35",
  );
  eq("why chart: setups in order", dom.why.map((r) => r.name).join(","), LABELS.join(","));
  ok(
    "why chart: cell order is passed, code rules, accessibility, did not match",
    dom.why.every((r) => /^p?k?f?m?$/.test(r.order)),
    dom.why.map((r) => r.order).join(" "),
  );
  ok(
    "why chart: tallies match the cells",
    dom.why.every((r, i) => {
      const s = split(SETUPS[i]);
      return (
        r.passed === `${s.p} passed` &&
        r.tally.join("|") ===
          [
            s.k && `${s.k} broke the code rules`,
            s.f && `${s.f} accessibility only`,
            s.m && `${s.m} did not match`,
          ]
            .filter(Boolean)
            .join("|")
      );
    }),
    dom.why[1].tally.join("|"),
  );
  ok(
    "why chart: row links are named with the split",
    dom.why.every((r, i) => {
      const s = split(SETUPS[i]);
      return (
        r.spoken ===
        `${LABELS[i]}: ${s.p} passed, ${[s.k && `${s.k} broke the code rules`, s.f && `${s.f} accessibility only`, s.m && `${s.m} did not match`].filter(Boolean).join(", ")}. Show these runs.`
      );
    }),
    dom.why[1].spoken,
  );
  eq(
    "why chart legend",
    dom.legend.join(" | "),
    "Passed | Matched, but broke the code rules | Accessibility only | Did not match the design",
  );
  eq("the pooled counts appear as big numbers once only", dom.countEls, 4);
  eq(
    "charts carry a hidden table each and no role=img",
    `${dom.hiddenTables.length},${dom.roleImg}`,
    "2,0",
  );
  eq(
    "hidden hero table",
    JSON.stringify(dom.hiddenTables[0].slice(1)),
    JSON.stringify(
      SETUPS.map((s, i) => [
        LABELS[i],
        String(pooled[i].pass),
        String(pooled[i].n - pooled[i].pass),
      ]),
    ),
  );
  eq(
    "hidden why table",
    JSON.stringify(dom.hiddenTables[1].slice(1)),
    JSON.stringify(
      SETUPS.map((s, i) => {
        const x = split(s);
        return [LABELS[i], String(x.p), String(x.k), String(x.f), String(x.m)];
      }),
    ),
  );
  const also = SETUPS.map(
    (s) => runs.filter((r) => r.setup === s && stateOf(r) === "look" && !r.clean).length,
  );
  ok(
    "why note: threshold, double failures, all runs built",
    dom.text.includes(
      `“Did not match” means fidelity below ${THRESHOLD.toFixed(2)}; ${also[0]} of those with no rules and ${also[3]} with Storybook MCP also broke the code rules. All ${runs.length} runs built.`,
    ) &&
      also[1] === 0 &&
      also[2] === 0 &&
      runs.every((r) => r.builds),
    also.join(","),
  );

  // the three paragraphs
  const c = facts.cells;
  const f = facts.findings;
  const look = (s) => runs.filter((r) => r.setup === s && stateOf(r) === "look").length;
  const med = (xs) => {
    const s = [...xs].sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const calls = (m) =>
    med(runs.filter((r) => r.setup === "sbmcp" && r.model === m).map((r) => r.mcpCalls));
  const usd = (n) => `$${n.toFixed(2)}`;
  ok(
    "paragraph: rules hygiene",
    dom.text.includes(
      `clean-code count went from ${f.rulesHygiene.sonnet[0]} to ${f.rulesHygiene.sonnet[2]} of ${f.rulesHygiene.sonnet[3]} (p = 0.00006). Its passes went from ${c["sonnet/bare"].pass} to ${c["sonnet/rules"].pass}. Across both models the number of runs that missed the design stayed at ${look("bare")} and ${look("rules")}.`,
    ) &&
      f.rulesHygiene.p === 0.00006 &&
      c["sonnet/bare"].clean === f.rulesHygiene.sonnet[0] &&
      c["sonnet/rules"].clean === f.rulesHygiene.sonnet[2],
  );
  ok(
    "paragraph: self-check",
    dom.text.includes(
      `Runs that missed the design fell from ${look("rules")} to ${look("render")}. Median fidelity rose from ${f.selfCheck.fidelityMedian.sonnet[0]} to ${f.selfCheck.fidelityMedian.sonnet[1]} for Sonnet and ${f.selfCheck.fidelityMedian.opus[0]} to ${f.selfCheck.fidelityMedian.opus[1]} for Opus. It costs more: ${f.selfCheck.seconds} per run, and a median of ${usd(f.selfCheck.costUsd.sonnet[0])} to ${usd(f.selfCheck.costUsd.sonnet[1])} for Sonnet and ${usd(f.selfCheck.costUsd.opus[0])} to ${usd(f.selfCheck.costUsd.opus[1])} for Opus. The agent looked a median of ${f.selfCheck.medianRenders} times.`,
    ),
  );
  ok(
    "paragraph: Storybook MCP",
    dom.text.includes(
      `Passes went from ${facts.pooled.rules.pass} to ${facts.pooled.sbmcp.pass} of ${facts.pooled.sbmcp.n} (p = ${facts.pValues.storybookVsRules.sonnet} for Sonnet, 1.0 for Opus). The agents did use it: a median of ${calls("sonnet")} calls per run for Sonnet and ${calls("opus")} for Opus.`,
    ) && facts.pValues.storybookVsRules.opus === 1,
    `${calls("sonnet")}, ${calls("opus")}`,
  );

  // the three findings
  eq(
    "three findings share one layout",
    `${dom.findings} ${[...new Set(dom.findingShape)].join(",")}`,
    "3 f-txt+f-ev",
  );
  const q = f.faqs;
  ok(
    "FAQs text uses facts.findings.faqs",
    dom.text.includes(
      `${q.layoutMatched} of ${q.runs} runs got that layout, and ${q.matchedWithCss} of them did it with custom CSS or inline styles such as ${q.hackExamples[0]}. ${q.dsWay} used the design system’s own layout props.`,
    ),
  );
  eq(
    "FAQs strip cells",
    JSON.stringify(dom.strip),
    JSON.stringify({
      p: q.dsWay,
      k: q.matchedWithCss,
      m: q.runs - q.layoutMatched,
      keys: [
        `${q.dsWay} the design system’s way`,
        `${q.matchedWithCss} with custom CSS`,
        `${q.runs - q.layoutMatched} did not get the layout`,
      ],
      interactive: 0,
    }),
  );
  const files = [...q.hackExcerpt.files, ...q.dsWayExcerpt.files];
  eq(
    "FAQs excerpts are verbatim",
    JSON.stringify(dom.code),
    JSON.stringify(files.map((x) => x.code.replace(/\s+/g, " ").trim())),
  );
  eq(
    "FAQs excerpts are headed by their file paths",
    dom.codePaths.join(","),
    files.map((x) => x.path).join(","),
  );
  eq(
    "FAQs excerpts link to their runs",
    dom.codeLinks.join(","),
    `#/run/${q.hackExcerpt.run},#/run/${q.dsWayExcerpt.run}`,
  );
  ok(
    "Opus against Sonnet text",
    dom.text.includes(
      `Opus passed ${f.opusVsSonnet.opus} of ${f.opusVsSonnet.n} runs, Sonnet ${f.opusVsSonnet.sonnet}. The whole experiment cost ${usd(facts.costUsdTotal)}.`,
    ) &&
      runs.filter((r) => r.model === "opus" && r.pass).length === f.opusVsSonnet.opus &&
      runs.filter((r) => r.model === "sonnet" && r.pass).length === f.opusVsSonnet.sonnet,
  );
  eq(
    "Opus against Sonnet table",
    JSON.stringify(dom.tables[0].slice(1)),
    JSON.stringify(
      SETUPS.map((s, i) => [
        LABELS[i],
        String(c[`sonnet/${s}`].pass),
        String(c[`opus/${s}`].pass),
        usd(c[`sonnet/${s}`].costMedianUsd),
        usd(c[`opus/${s}`].costMedianUsd),
      ]),
    ),
  );
  ok(
    "heading claim: Opus passed more on every setup",
    SETUPS.every((s) => c[`opus/${s}`].pass > c[`sonnet/${s}`].pass) &&
      dom.text.includes("Opus beat Sonnet on every setup, at about twice the cost."),
  );
  const ratios = SETUPS.map((s) => c[`opus/${s}`].costMedianUsd / c[`sonnet/${s}`].costMedianUsd);
  ok(
    "heading claim: about twice the cost (ratio 1.8 to 2.3 on every setup)",
    ratios.every((r) => r >= 1.8 && r <= 2.3),
    ratios.map((r) => r.toFixed(2)).join(", "),
  );
  ok(
    "dek claim: nearly doubled (46 / 24 at least 1.8)",
    facts.pooled.render.pass / facts.pooled.rules.pass >= 1.8 &&
      dom.text.includes("nearly doubled it"),
    (facts.pooled.render.pass / facts.pooled.rules.pass).toFixed(2),
  );
  const tagTask = runs.find((r) => r.id === f.examples.tag.run).task;
  const contrast = (m) => {
    const rs = runs.filter((r) => r.task === tagTask && r.model === m);
    return `${rs.filter((r) => r.axe.run > r.axe.ref).length} of ${rs.length}`;
  };
  ok(
    "tag contrast text",
    dom.text.includes(
      `${f.tagContrast} ${contrast("sonnet")} Sonnet runs on this page added a contrast problem. Opus: ${contrast("opus")}.`,
    ),
    `${contrast("sonnet")} / ${contrast("opus")}`,
  );
  eq(
    "tag crops: design and run, the run opens the inspector",
    `${dom.crops} ${dom.cropLink}`,
    `2 ${f.examples.tag.run}`,
  );
  ok("no invented contrast ratio", !/\d(\.\d+)?\s*:\s*1\b/.test(dom.text));

  // example
  const ex = (setup) =>
    runs
      .filter((r) => r.task === "PricingGrid" && r.model === "sonnet" && r.setup === setup)
      .sort((a, b) => a.rep - b.rep);
  eq(
    "example rows: all ten runs of the two cells, in order",
    JSON.stringify(dom.example),
    JSON.stringify(
      ["rules", "render"].map((s) => ({
        h: `${facts.setupLabels[s]} ${ex(s).filter((r) => r.pass).length} of 5 passed`,
        ids: ex(s).map((r) => r.id),
      })),
    ),
  );
  ok(
    "example text and its caution",
    dom.text.includes(
      `With the rules file alone ${ex("rules").filter((r) => r.pass).length} of 5 passed`,
    ) &&
      dom.text.includes(
        `With the self-check ${ex("render").filter((r) => r.pass).length} of 5 passed`,
      ) &&
      dom.text.includes(
        `This is one of ${facts.tasks.length * SETUPS.length * 2} page, setup and model combinations, and single combinations are noisy. On this same page Sonnet with no rules passed ${ex("bare").filter((r) => r.pass).length} of 5.`,
      ),
  );

  // gallery and method
  const perTask = facts.tasks.map((t) => runs.filter((r) => r.task === t && r.pass).length);
  eq(
    "gallery tabs: page names and passes",
    dom.tabs.join(" | "),
    facts.tasks.map((t, i) => `${taskLabel(t)}${perTask[i]} of 40 passed`).join(" | "),
  );
  eq("gallery tab counts in data", perTask.join(","), "2,22,20,36,10,18");
  eq("default tab", dom.selected, "PricingGrid");
  const hi = perTask.indexOf(Math.max(...perTask));
  const lo = perTask.indexOf(Math.min(...perTask));
  ok(
    "gallery dek: easiest and hardest page",
    dom.text.includes(
      `${taskLabel(facts.tasks[hi])} passed ${perTask[hi]} of 40 times. ${taskLabel(facts.tasks[lo])} passed ${perTask[lo]} of 40.`,
    ),
  );
  eq(
    "all five caveats, verbatim, not collapsed",
    JSON.stringify([dom.caveats, dom.caveatsOpen]),
    JSON.stringify([facts.caveats, true]),
  );
  eq("pass rule: four checks in full", JSON.stringify(dom.rule), JSON.stringify(facts.passRule));
  eq(
    "method: the four setups in order, described verbatim",
    JSON.stringify(dom.setups),
    JSON.stringify(SETUPS.map((s) => [facts.setupLabels[s], facts.setupDescriptions[s]])),
  );
  eq("method: six designs in order", dom.designs.join(","), facts.tasks.map(taskLabel).join(","));
  const ds = facts.designSystem;
  ok(
    "method: how it was run",
    dom.text.includes(
      `${facts.tasks.length} pages × ${SETUPS.length} setups × 2 models × ${facts.runsPerCell} runs = ${facts.totalRuns} runs. Agent: ${facts.agent}. Design system: ${ds.name} by ${ds.by}, commit ${ds.commit}, ${ds.license} licence.`,
    ) &&
      dom.text.includes(`Total cost ${usd(facts.costUsdTotal)}`) &&
      facts.tasks.length * SETUPS.length * 2 * facts.runsPerCell === runs.length,
  );
  const p = facts.pValues;
  ok(
    "p-values shown",
    dom.text.includes(
      `p-values: ${p.note}. Self-check against rules file: Sonnet ${p.selfCheckVsRules.sonnet}, Opus ${p.selfCheckVsRules.opus}, pooled ${p.selfCheckVsRules.pooled}. Rules file against no rules: Sonnet ${p.rulesVsBare.sonnet}, Opus ${p.rulesVsBare.opus}.`,
    ),
  );
  eq(
    "passes by page and setup table",
    JSON.stringify(dom.tables[1].slice(1)),
    JSON.stringify(
      facts.tasks.map((t) => [
        taskLabel(t),
        ...SETUPS.map(
          (s) => `${runs.filter((r) => r.task === t && r.setup === s && r.pass).length} of 10`,
        ),
      ]),
    ),
  );
  eq(
    "tables list the setups in order",
    `${dom.tables[0]
      .slice(1)
      .map((r) => r[0])
      .join(",")} / ${dom.tables[1][0].slice(1).join(",")}`,
    `${LABELS.join(",")} / ${LABELS.join(",")}`,
  );
  eq("footer links", dom.footer.join(" "), `${facts.repo} ${facts.writeup} ${ds.url}`);

  // every tab: rows, counts, thumbnails
  let thumbsOk = true;
  let wordsFit = true;
  let maxThumbs = 0;
  for (const t of facts.tasks) {
    await page.locator(`#tab-${t}`).click();
    const g = await page.evaluate(() => ({
      rows: [...document.querySelectorAll("#gal-rows .grow")].map((r) => ({
        h: r.querySelector(".grow-h").textContent.replace(/\s+/g, " ").trim(),
        ids: [...r.querySelectorAll(".t")].map((x) => x.dataset.run),
      })),
      thumbs: [...document.querySelectorAll("#gal-rows .t")].map((x) => ({
        id: x.dataset.run,
        cell: x.querySelector(".t-s .c").className,
        word: x.querySelector(".t-s span")?.textContent ?? "",
        label: x.getAttribute("aria-label"),
        fits: x.querySelector(".t-s").scrollWidth <= x.querySelector(".t-s").clientWidth + 0.5,
      })),
      total: document.querySelectorAll(".t").length,
      hash: location.hash,
    }));
    maxThumbs = Math.max(maxThumbs, g.total);
    const want = SETUPS.map((s) => {
      const rs = sorted.filter((r) => r.task === t && r.setup === s);
      return {
        h: `${facts.setupLabels[s]}${rs.filter((r) => r.pass).length} of 10 passed`,
        ids: rs.map((r) => r.id),
      };
    });
    if (JSON.stringify(g.rows) !== JSON.stringify(want)) {
      thumbsOk = false;
      console.log("       rows differ on", t, JSON.stringify(g.rows[0]), JSON.stringify(want[0]));
    }
    for (const x of g.thumbs) {
      const r = runs.find((y) => y.id === x.id);
      const st = stateOf(r);
      const cell = { pass: "c p", look: "c m", code: "c k", a11y: "c f", build: "c f" }[st];
      const word = {
        pass: "",
        look: "layout",
        code: "code rules",
        a11y: "accessibility",
        build: "build",
      }[st];
      const label = `${taskLabel(r.task)}, ${facts.setupLabels[r.setup]}, ${r.model === "sonnet" ? "Sonnet" : "Opus"}, run ${r.rep}: ${r.pass ? "passed" : `failed, ${word}`}`;
      if (x.cell !== cell || x.word !== word || x.label !== label) {
        thumbsOk = false;
        console.log("       thumbnail differs", x.id, x.cell, x.word, x.label);
      }
      if (!x.fits) {
        wordsFit = false;
        console.log("       reason word does not fit", x.id);
      }
    }
    if (t !== "PricingGrid" && g.hash !== `#/runs/${t}`) thumbsOk = false;
  }
  ok("every tab: four setup rows in order, forty runs in order, counts from the data", thumbsOk);
  ok(
    "every thumbnail: state by shape, a reason word when failed, a full accessible name",
    thumbsOk,
  );
  ok("reason words fit under their thumbnails at 1440", wordsFit);
  eq("at most 40 gallery thumbnails plus the ten of the example are in the DOM", maxThumbs, 50);
  await ctx.close();
}

/* ── 4. One system: type sizes, colours, CSS, fonts ────────────────────────────────────────────── */
console.log("\nOne system");
const contrastPairs = {};
for (const [w, h, touch] of [
  [1440, 900, false],
  [390, 844, true],
]) {
  for (const scheme of SCHEMES) {
    const { ctx, page } = await open(
      { w, h, touch, scheme },
      "#/run/ProductDetails-rules-sonnet-2",
    );
    await page.waitForSelector("dialog[open]");
    await page.waitForTimeout(500);
    const t = await page.evaluate(() => {
      const sizes = {};
      const mono = [];
      const upper = [];
      for (const el of document.querySelectorAll("body *")) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none") continue;
        sizes[cs.fontSize] = (sizes[cs.fontSize] ?? 0) + 1;
        if (/JetBrains/.test(cs.fontFamily) && !el.closest("code, pre"))
          mono.push(el.tagName + "." + el.className);
        if (
          cs.textTransform !== "none" ||
          cs.fontStyle !== "normal" ||
          parseFloat(cs.letterSpacing) > 0
        )
          upper.push(el.tagName + "." + el.className);
      }
      const probe = (v) => {
        const d = document.createElement("i");
        d.style.color = `var(${v})`;
        document.body.append(d);
        const c = getComputedStyle(d).color;
        d.remove();
        return c;
      };
      const tokens = Object.fromEntries(
        [
          "--ground",
          "--surface",
          "--ink",
          "--ink-2",
          "--hairline",
          "--cell-empty",
          "--cell-edge",
          "--accent",
          "--accent-text",
          "--shot-mark",
          "--shot-ink",
        ].map((k) => [k, probe(k)]),
      );
      const px = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize);
      return {
        sizes,
        mono,
        upper,
        tokens,
        h1: px("h1"),
        h2: px("main h2"),
        count: px(".count"),
        fonts: [...document.fonts]
          .filter((f) => f.status === "loaded")
          .map((f) => f.family.replace(/"/g, "")),
      };
    });
    const allowed = new Set([13, 16, 17, 19, 21, 24, t.h1, t.h2, t.count].map((n) => `${n}px`));
    const extra = Object.keys(t.sizes).filter((s) => !allowed.has(s));
    ok(
      `${w} ${scheme}: type sizes are only the scale (13, 16/17, 19/21, 24, h2, h1, count)`,
      extra.length === 0,
      `${Object.keys(t.sizes).join(" ")}${extra.length ? ` extra: ${extra}` : ""}`,
    );
    ok(
      `${w} ${scheme}: clamps resolve to the expected sizes`,
      t.h1 === Math.min(72, Math.max(34, w * 0.052)) &&
        t.h2 === Math.min(36, Math.max(24, +(w * 0.026).toFixed(2))) &&
        t.count === Math.min(56, Math.max(28, +(w * 0.044).toFixed(2))),
      `h1 ${t.h1} h2 ${t.h2} count ${t.count}`,
    );
    ok(
      `${w} ${scheme}: mono only on code and run IDs`,
      t.mono.length === 0,
      t.mono.slice(0, 3).join(" "),
    );
    ok(
      `${w} ${scheme}: no uppercase, italic or letter-spaced text`,
      t.upper.length === 0,
      t.upper.slice(0, 3).join(" "),
    );
    if (w === 1440)
      ok(
        `${scheme}: Archivo and JetBrains Mono are the loaded faces`,
        t.fonts.includes("Archivo Variable") &&
          t.fonts.includes("JetBrains Mono Variable") &&
          t.fonts.every((f) => /Archivo|JetBrains/.test(f)),
        t.fonts.join(", "),
      );
    contrastPairs[scheme] = t.tokens;
    await ctx.close();
  }
}
{
  const lum = (rgb) => {
    const [r, g, b] = rgb
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((v) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const WHITE = "rgb(255, 255, 255)";
  for (const scheme of SCHEMES) {
    const t = contrastPairs[scheme];
    const pairs = [
      ["ink on ground", t["--ink"], t["--ground"], 4.5],
      ["ink on surface", t["--ink"], t["--surface"], 4.5],
      ["ink-2 on ground", t["--ink-2"], t["--ground"], 4.5],
      ["ink-2 on surface", t["--ink-2"], t["--surface"], 4.5],
      ["accent-text on ground", t["--accent-text"], t["--ground"], 4.5],
      ["accent-text on surface", t["--accent-text"], t["--surface"], 4.5],
      ["accent on ground", t["--accent"], t["--ground"], 3],
      ["cell-edge on ground", t["--cell-edge"], t["--ground"], 3],
      ["cell-edge on surface", t["--cell-edge"], t["--surface"], 3],
      ["shot-mark on a white screenshot", t["--shot-mark"], WHITE, 3],
      ["shot-ink on a white screenshot", t["--shot-ink"], WHITE, 3],
    ];
    const got = pairs.map(([n, a, b, min]) => ({ n, r: ratio(a, b), min }));
    ok(
      `${scheme}: every colour pair meets its contrast floor`,
      got.every((p) => p.r >= p.min),
      got.map((p) => `${p.n} ${p.r.toFixed(1)}`).join(", "),
    );
  }
  eq(
    "light theme tokens",
    [
      contrastPairs.light["--ground"],
      contrastPairs.light["--ink"],
      contrastPairs.light["--accent"],
    ].join(" "),
    "rgb(243, 243, 240) rgb(17, 19, 18) rgb(224, 58, 30)",
  );
  eq(
    "dark theme tokens (not an inversion)",
    [
      contrastPairs.dark["--ground"],
      contrastPairs.dark["--surface"],
      contrastPairs.dark["--ink"],
      contrastPairs.dark["--accent"],
    ].join(" "),
    "rgb(15, 17, 16) rgb(24, 27, 26) rgb(236, 238, 234) rgb(255, 90, 60)",
  );
  eq(
    "outlines on screenshots keep their colours in dark",
    [contrastPairs.dark["--shot-mark"], contrastPairs.dark["--shot-ink"]].join(" "),
    [contrastPairs.light["--shot-mark"], contrastPairs.light["--shot-ink"]].join(" "),
  );
}
{
  // the accent appears in exactly three places
  const { ctx, page } = await open({ w: 1440, h: 900 });
  await settle(page);
  const where = await page.evaluate(() => {
    const d = document.createElement("i");
    d.style.color = "var(--accent)";
    document.body.append(d);
    const accent = getComputedStyle(d).color;
    d.remove();
    const out = new Set();
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest(".zoom-c")) continue; // outlines on screenshots use the fixed screenshot colour
      const cs = getComputedStyle(el);
      if (
        [
          cs.color,
          cs.backgroundColor,
          cs.borderTopColor,
          cs.outlineColor,
          cs.textDecorationColor,
        ].includes(accent)
      )
        out.add(
          el.closest(".chart-why, .legend")
            ? "why chart"
            : el.closest(".strip")
              ? "FAQs strip"
              : el.closest(".t-s, .mini")
                ? "thumbnail cell"
                : `${el.tagName}.${el.className}`,
        );
    }
    return [...out].sort();
  });
  eq(
    "accent is used only for did-not-match cells on the page",
    where.join(", "),
    "FAQs strip, thumbnail cell, why chart",
  );
  await ctx.close();
}
{
  const src = readdirSync(path.join(SITE, "src")).map((f) => [
    f,
    readFileSync(path.join(SITE, "src", f), "utf8"),
  ]);
  src.push(["index.html", readFileSync(path.join(SITE, "index.html"), "utf8")]);
  const css = src.find(([f]) => f === "styles.css")[1];
  const bans = [
    ["text-transform: uppercase", /text-transform:\s*uppercase/],
    ["positive letter-spacing", /letter-spacing:\s*(?!-|0)[\d.]/],
    ["italic", /font-style:\s*italic/],
    ["box-shadow", /box-shadow/],
    ["gradient", /gradient/],
    ["filter", /(^|[\s;{])filter:/],
    ["backdrop-filter or blur", /backdrop-filter|blur\(/],
    ["serif face", /(?<!sans-)serif/],
  ];
  for (const [name, re] of bans) ok(`CSS has no ${name}`, !re.test(css));
  const times = [...css.matchAll(/(\d+)ms/g)].map((m) => Number(m[1]));
  ok(
    "CSS durations are only 120, 240 and 400ms (plus the 18 and 20ms staggers)",
    times.every((t) => [0, 18, 20, 120, 240, 400].includes(t)),
    [...new Set(times)].join(" "),
  );
  ok(
    "CSS has no durations in seconds",
    !/(transition|animation)[^;{}]*[\d.]s\b/.test(css.replace(/\d+ms/g, "")),
  );
  const curves = [
    ...new Set([...css.matchAll(/cubic-bezier\([^)]*\)/g)].map((m) => m[0].replace(/\s/g, ""))),
  ];
  ok(
    "one easing curve",
    curves.length === 1 &&
      curves[0] === "cubic-bezier(0.2,0,0,1)" &&
      !/ease-in|ease-out|linear\b/.test(css),
    curves.join(" "),
  );
  ok(
    "no numbered section labels, A to D prefixes or eyebrows in the markup",
    !src.some(([, text]) => /setupKey|eyebrow|Finding \d|>0\d\s/.test(text)),
  );
  const pkg = JSON.parse(readFileSync(path.join(SITE, "package.json"), "utf8"));
  ok(
    "fonts: Archivo and JetBrains Mono via fontsource",
    !!pkg.devDependencies["@fontsource-variable/archivo"] &&
      !!pkg.devDependencies["@fontsource-variable/jetbrains-mono"],
  );
}
{
  // two block widths at 1440: every block's right edge lands on the 5, 7 or 12 column line
  const { ctx, page } = await open({ w: 1440, h: 900 });
  await settle(page);
  const edges = await page.evaluate(() => {
    const wrap = document.querySelector(".wrap").getBoundingClientRect();
    const col = (wrap.width - 264) / 12;
    const line = (n) => wrap.left + col * n + 24 * (n - 1);
    const lines = { 3: line(3), 5: line(5), 7: line(7), 10: line(10), 12: line(12) };
    const out = [];
    for (const s of [
      ".txt",
      ".ex-design",
      ".ex-rows",
      ".f-txt",
      ".f-ev",
      ".m-main",
      ".m-side",
      ".gal-side",
      ".gal-rows",
      ".tabs",
      "#chart-hero",
      "#chart-why",
      "#chart-hero .cells",
      ".tbl",
    ]) {
      for (const el of document.querySelectorAll(s)) {
        if (el.closest("details:not([open])")) continue;
        const r = el.getBoundingClientRect().right;
        if (!Object.values(lines).some((x) => Math.abs(x - r) < 1.5))
          out.push(`${s} ${Math.round(r)}`);
      }
    }
    return out;
  });
  ok(
    "blocks end on the grid's column lines at 1440",
    edges.length === 0,
    edges.slice(0, 5).join(" | "),
  );
  await ctx.close();
}

/* ── 5. Gallery ────────────────────────────────────────────────────────────────────────────────── */
console.log("\nGallery");
{
  const { ctx, page, errors } = await open({ w: 1440, h: 900 });
  await settle(page);
  const g = await page.evaluate(() => {
    const box = document.querySelector("#gallery").getBoundingClientRect();
    return {
      h: Math.round(box.height),
      tablist: document.querySelectorAll("#gal-tabs[role=tablist] [role=tab]").length,
      stops: document.querySelectorAll('#gal-tabs [tabindex="0"]').length,
      gridStops: document.querySelectorAll('#gal-rows .t[tabindex="0"]').length,
      exStops: document.querySelectorAll('#ex-grid .t[tabindex="0"]').length,
      lazy: [...document.querySelectorAll("#gal-rows img")].every(
        (i) => i.loading === "lazy" && i.getAttribute("width") && i.getAttribute("height"),
      ),
      tenInLine: [...document.querySelectorAll("#gal-rows .grow")].every(
        (r) =>
          new Set(
            [...r.querySelectorAll(".t")].map((t) => Math.round(t.getBoundingClientRect().top)),
          ).size === 1,
      ),
      labels: [...document.querySelectorAll("#gal-rows .grp-l")]
        .filter((l) => l.getClientRects().length)
        .map((l) => l.textContent)
        .join(","),
      sticky: getComputedStyle(document.querySelector(".gal-side")).position,
    };
  });
  ok("gallery fits one screen at 1440×900", g.h <= 900, `${g.h}px`);
  eq(
    "six tabs, one tab stop; the grid is one tab stop",
    `${g.tablist} ${g.stops} ${g.gridStops} ${g.exStops}`,
    "6 1 1 1",
  );
  ok("thumbnails are lazy with explicit sizes", g.lazy);
  ok(
    "ten thumbnails in one line per setup at 1440; Sonnet and Opus named once; design is sticky",
    g.tenInLine && g.labels === "Sonnet,Opus" && g.sticky === "sticky",
    g.labels,
  );

  // tab change and "Failed only" keep the layout and the scroll position
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    document.querySelector("#gal-rows").scrollIntoView({ block: "center" });
  });
  const snap = () =>
    page.evaluate(() => ({
      y: scrollY,
      h: document.documentElement.scrollHeight,
      boxes: [...document.querySelectorAll("#gal-rows .t")]
        .map((t) => {
          const r = t.getBoundingClientRect();
          return [Math.round(r.left), Math.round(r.top), Math.round(r.width)];
        })
        .join(";"),
    }));
  const before = await snap();
  await page.locator("#failed-only").click();
  await page.waitForTimeout(400);
  const filtered = await snap();
  ok(
    "Failed only: nothing reflows and the scroll position stays",
    JSON.stringify(before) === JSON.stringify(filtered),
  );
  const dim = await page.evaluate(() => ({
    dim: [...document.querySelectorAll("#gal-rows .t.dim")].map((t) => t.dataset.run),
    opacity: [
      ...new Set(
        [...document.querySelectorAll("#gal-rows .t.dim")].map((t) => getComputedStyle(t).opacity),
      ),
    ].join(),
    roving: document.querySelector('#gal-rows .t[tabindex="0"]').dataset.run,
    checked: document.querySelector("#failed-only").getAttribute("aria-checked"),
  }));
  const pg = sorted.filter((r) => r.task === "PricingGrid");
  eq(
    "Failed only: passed thumbnails drop to 25% and leave the roving order",
    JSON.stringify(dim),
    JSON.stringify({
      dim: pg.filter((r) => r.pass).map((r) => r.id),
      opacity: "0.25",
      roving: pg.find((r) => !r.pass).id,
      checked: "true",
    }),
  );
  await page
    .locator("#gal-rows")
    .screenshot({ path: path.join(SHOTS, "gallery-1440-failed-only.png") });
  await page.locator("#tab-FAQs").click();
  await page.waitForTimeout(400);
  const other = await snap();
  ok(
    "tab change: same grid, same scroll position, same page height",
    other.y === before.y && other.h === before.h && other.boxes === before.boxes,
    `${before.y} to ${other.y}, ${before.h} to ${other.h}`,
  );
  ok(
    "Failed only is kept across tabs",
    await page.evaluate(() => document.querySelectorAll("#gal-rows .t.dim").length === 2),
  );
  await page.locator("#failed-only").click();

  // keyboard: tabs, then the grid
  await page.locator("#tab-FAQs").focus();
  await page.keyboard.press("ArrowRight");
  eq(
    "arrow keys move between tabs",
    await page.evaluate(
      () =>
        `${document.activeElement.id} ${document.querySelector("[role=tab][aria-selected=true]").id} ${location.hash}`,
    ),
    "tab-ProductDetails tab-ProductDetails #/runs/ProductDetails",
  );
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  eq(
    "Home and End work on the tabs",
    await page.evaluate(() => document.activeElement.id),
    "tab-PricingGrid",
  );
  let tabs = 0;
  while (
    tabs++ < 6 &&
    !(await page.evaluate(() => document.activeElement?.matches("#gal-rows .t")))
  )
    await page.keyboard.press("Tab");
  const first = await page.evaluate(() => document.activeElement?.dataset.run);
  eq("Tab reaches the first thumbnail", first, pg[0].id);
  await page.waitForTimeout(300);
  ok(
    "a focused thumbnail shows the preview with its run ID",
    await page.evaluate(
      () =>
        document.querySelector("#pv").classList.contains("on") &&
        document.querySelector("#pv code").textContent === document.activeElement.dataset.run,
    ),
  );
  ok(
    "the preview sits under the thumbnail, clear of it, its status word and its row heading",
    await page.evaluate(() => {
      const pv = document.querySelector("#pv").getBoundingClientRect();
      const a = (
        document.querySelector(".t.hot, .c.hot") ?? document.activeElement
      ).getBoundingClientRect();
      return (
        pv.top >= a.bottom && pv.left >= 0 && pv.right <= innerWidth && pv.bottom <= innerHeight
      );
    }),
  );
  await page.screenshot({ path: path.join(SHOTS, "gallery-1440-preview.png") });
  for (const k of [
    "ArrowRight",
    "ArrowRight",
    "ArrowDown",
    "End",
    "ArrowUp",
    "Home",
    "ArrowDown",
    "ArrowDown",
    "ArrowRight",
    "ArrowRight",
    "ArrowRight",
    "ArrowRight",
    "ArrowRight",
  ])
    await page.keyboard.press(k);
  const picked = await page.evaluate(() => document.activeElement?.dataset.run);
  eq(
    "arrow keys move by thumbnail and by row, across the model gap; Home and End go to the row ends",
    picked,
    sorted.filter((r) => r.task === "PricingGrid" && r.setup === "render")[5].id,
  );
  await page.keyboard.press("Tab");
  ok(
    "the grid is left with one Tab",
    await page.evaluate(() => !document.activeElement.matches("#gal-rows .t")),
  );
  await page.keyboard.press("Shift+Tab");
  eq(
    "and re-entered at the same thumbnail",
    await page.evaluate(() => document.activeElement?.dataset.run),
    picked,
  );
  await page.keyboard.press("Enter");
  await page.waitForSelector("dialog.insp[open]");
  await page.waitForTimeout(700);
  eq(
    "Enter opens the inspector on that run",
    await page.evaluate(() => location.hash),
    `#/run/${picked}`,
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(700);
  eq(
    "Escape closes it and focus returns to the same thumbnail",
    await page.evaluate(() => document.activeElement?.dataset.run),
    picked,
  );
  await page.keyboard.press("Space");
  await page.waitForSelector("dialog.insp[open]");
  ok("Space opens the inspector too", true);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(700);

  // hero cells are pointer shortcuts; rows are links to the gallery row
  await page.evaluate(() => scrollTo(0, 0));
  const cell = page.locator("#chart-hero .row").nth(2).locator(".c").nth(50);
  const cellRun = await cell.getAttribute("data-run");
  await cell.hover();
  await page.waitForTimeout(350);
  ok(
    "hovering a hero cell shows that run's preview",
    await page.evaluate(
      (id) =>
        document.querySelector("#pv").classList.contains("on") &&
        document.querySelector("#pv code").textContent === id,
      cellRun,
    ),
  );
  ok(
    "the preview sits under the hovered cell, clear of the lede",
    await page.evaluate(() => {
      const pv = document.querySelector("#pv").getBoundingClientRect();
      const a = (
        document.querySelector(".t.hot, .c.hot") ?? document.activeElement
      ).getBoundingClientRect();
      return (
        pv.top >= a.bottom && pv.left >= 0 && pv.right <= innerWidth && pv.bottom <= innerHeight
      );
    }),
  );
  await page.screenshot({ path: path.join(SHOTS, "hero-1440-cell-preview.png") });
  await cell.click();
  await page.waitForSelector("dialog.insp[open]");
  eq(
    "clicking a hero cell opens that run",
    await page.evaluate(() => location.hash),
    `#/run/${cellRun}`,
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(500);
  await page.locator("#chart-hero .row").nth(2).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  eq(
    "a hero row goes to its setup's row in the gallery and focuses the heading",
    await page.evaluate(
      () =>
        `${location.hash} ${document.activeElement.id} ${document.activeElement.getBoundingClientRect().top > 0 && document.activeElement.getBoundingClientRect().bottom < innerHeight}`,
    ),
    "#/setup/render row-render true",
  );
  ok(
    "the row arrived at is marked with a 2px ring",
    await page.evaluate(() => {
      const cs = getComputedStyle(document.activeElement);
      return (
        document.activeElement.matches(".grow-h") &&
        cs.outlineStyle === "solid" &&
        cs.outlineWidth === "2px"
      );
    }),
  );
  await page.screenshot({ path: path.join(SHOTS, "gallery-1440-setup-arrival.png") });
  ok(
    "gallery run: no console errors or failed requests",
    errors.length === 0,
    errors.slice(0, 3).join(" | "),
  );
  await ctx.close();
}
for (const [w, h] of [
  [390, 844],
  [360, 640],
]) {
  const { ctx, page } = await open({ w, h, touch: true });
  await settle(page);
  const g = await page.evaluate(() => {
    const strip = document.querySelector("#gal-rows .grow-s");
    const t = strip.querySelector(".t").getBoundingClientRect();
    return {
      h: Math.round(document.querySelector("#gallery").getBoundingClientRect().height),
      thumb: Math.round(t.width),
      scrolls:
        strip.scrollWidth > strip.clientWidth && getComputedStyle(strip).overflowX === "auto",
      snap: getComputedStyle(strip).scrollSnapType.replace(/^x$/, "x proximity"),
      mini: [...document.querySelectorAll("#gal-rows .mini")]
        .map((m) => m.querySelectorAll(".c").length)
        .join(),
      miniShown: document.querySelector("#gal-rows .mini").getClientRects().length > 0,
      chips: getComputedStyle(document.querySelector("#gal-tabs")).overflowX,
      chipH: Math.round(
        document.querySelector("#gal-tabs [role=tab]").getBoundingClientRect().height,
      ),
      selectedInView: (() => {
        const r = document.querySelector("#gal-tabs [aria-selected=true]").getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth;
      })(),
    };
  });
  ok(
    `${w}: gallery is no taller than two screens`,
    g.h <= h * 2 || (w === 360 && g.h <= 844 * 2),
    `${g.h}px`,
  );
  eq(
    `${w}: snap strips of 136px thumbnails, a ten-cell mini strip per row, chip tabs`,
    JSON.stringify({ ...g, h: 0 }),
    JSON.stringify({
      h: 0,
      thumb: 136,
      scrolls: true,
      snap: "x proximity",
      mini: "10,10,10,10",
      miniShown: true,
      chips: "auto",
      chipH: 44,
      selectedInView: true,
    }),
  );
  if (w === 390) {
    // a tap on a hero cell goes to the row link, not the inspector
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator("#chart-hero .row").nth(2).locator(".c").nth(3).tap();
    await page.waitForTimeout(900);
    eq(
      "touch: tapping a hero cell follows the row link",
      await page.evaluate(() => `${location.hash} ${document.querySelector("#insp").open}`),
      "#/setup/render false",
    );
    ok(
      "touch: no hover preview",
      await page.evaluate(() => !document.querySelector("#pv").classList.contains("on")),
    );
  }
  await ctx.close();
}

/* ── 6. The inspector ──────────────────────────────────────────────────────────────────────────── */
console.log("\nInspector");
const EXAMPLE = facts.findings.examples.tag.run; // fails on layout and accessibility
const marksOf = (id) =>
  JSON.parse(readFileSync(path.join(DIST, "data/marks", `${id}.json`), "utf8")).texts.filter(
    (t) => t.miss.length,
  ).length;
const PASSING = runs.find((r) => r.pass && r.task === "PricingGrid" && marksOf(r.id) === 0).id;
const PASSING_WITH_DIFFS = runs.find((r) => r.pass && marksOf(r.id) > 0).id;
const TALL = runs.find(
  (r) => r.task === "PanelSections" && stateOf(r) === "look" && r.setup === "rules",
).id;
for (const [label, w, h, touch, form] of [
  ["desktop", 1440, 900, false, "side"],
  ["wide", 2560, 1440, false, "side"],
  ["laptop", 1024, 768, false, "side"],
  ["tablet", 768, 1024, true, "toggle"],
  ["mobile", 390, 844, true, "toggle"],
  ["small", 360, 640, true, "toggle"],
  ["landscape", 844, 390, true, "toggle"],
]) {
  for (const scheme of SCHEMES) {
    if (QUICK && scheme === "dark") continue;
    if (["wide", "small", "landscape", "tablet"].includes(label) && scheme === "dark") continue;
    const { ctx, page, errors } = await open({ w, h, scheme, touch }, `#/run/${EXAMPLE}`);
    await page.waitForSelector("dialog.insp[open]");
    await page.waitForFunction(
      () => document.querySelector("#insp-diff").getAttribute("aria-checked") === "true",
    );
    await page.waitForTimeout(700);
    const r = runs.find((x) => x.id === EXAMPLE);
    const tag = `inspector ${label} ${scheme}`;
    await page.screenshot({ path: path.join(SHOTS, `insp-${label}-differences-${scheme}.png`) });
    const s = await page.evaluate(() => {
      const d = document.querySelector("#insp");
      const vis = (e) => !!e && e.getClientRects().length > 0;
      const box = (sel) => {
        const b = d.querySelector(sel)?.getBoundingClientRect();
        return b ? { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height } : null;
      };
      const run = box("#insp-run"),
        design = box("#insp-design");
      return {
        modal: d.matches(":modal"),
        label: document.getElementById(d.getAttribute("aria-labelledby"))?.textContent,
        id: d.querySelector("#insp-id").textContent,
        idShown: vis(d.querySelector("#insp-id")),
        tabs: d.querySelectorAll("[role=tab], [role=tablist]").length,
        switches: d.querySelectorAll("[role=switch]").length,
        handle: !!d.querySelector(".dv-h, [role=slider]"),
        views: [...d.querySelectorAll(".vw-b")]
          .filter(vis)
          .map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`)
          .join(),
        shown: [".pane-design", ".pane-run"]
          .filter((x) => getComputedStyle(d.querySelector(x)).visibility === "visible")
          .join(),
        crop:
          d.querySelector("#insp-scroll").scrollHeight -
          d.querySelector("#insp-scroll").clientHeight,
        rows: [...d.querySelectorAll(".diff .small")].map((x) =>
          parseInt(x.textContent.replace(/^\d+ of /, "")),
        ),
        diffHead: d.querySelector(".diffs h4")?.textContent,
        sideBySide:
          Math.abs(run.t - design.t) < 1 && design.r < run.l && Math.abs(run.w - design.w) < 1,
        overlaid: Math.abs(run.l - design.l) < 1 && Math.abs(run.w - design.w) < 1,
        railW: Math.round(box("#insp-rail").w),
        runW: Math.round(run.w),
        inW: Math.round(box(".in").w),
        outlines: d.querySelectorAll(".pane-run .mk .mk-g").length,
        on: d.querySelector(".pane-run .mk").classList.contains("on"),
        lines: d.querySelectorAll(".mk line, .mk path").length,
        svgHidden: [...d.querySelectorAll(".mk")].every(
          (x) => x.getAttribute("aria-hidden") === "true",
        ),
        stroke: getComputedStyle(d.querySelector(".mk-o")).stroke,
        read: d.querySelector("#insp-read").textContent,
        live: d.querySelector("#insp-read").getAttribute("aria-live"),
        switchAbove: box("#insp-diff").b <= box("#insp-scroll").t + 1,
        switchInRail: !!d.querySelector("#insp-rail [role=switch]"),
        verdict: d.querySelector("#insp-verdict").textContent,
        verdictBottom: box("#insp-verdict").b,
        vh: innerHeight,
        pos: d.querySelector("#insp-pos").textContent,
        footer: vis(d.querySelector(".in-foot")),
        headerSteps: [...d.querySelectorAll(".in-nav [data-step]")].filter(vis).length,
        rail: d.querySelector("#insp-rail").innerText,
        pageScrollLocked: getComputedStyle(document.documentElement).overflowY === "hidden",
        selectedTab: document.querySelector("#gal-tabs [aria-selected=true]").dataset.task,
        text: d.innerText,
        imgFilter: [...d.querySelectorAll("img")].map((i) => getComputedStyle(i).filter).join(),
        zoom: (() => {
          const z = d.querySelector("#insp-zoom");
          const c = [...z.querySelectorAll(".zoom-c")].map((e) => e.getBoundingClientRect());
          const o = [...z.querySelectorAll(".zoom-o")].map((e) => e.getBoundingClientRect());
          return {
            display: getComputedStyle(z).display,
            has: z.classList.contains("has"),
            w: c.map((b) => Math.round(b.width)),
            h: c.map((b) => Math.round(b.height)),
            inside: o.every(
              (b, i) =>
                b.width > 8 &&
                b.left >= c[i].left - 5 &&
                b.right <= c[i].right + 5 &&
                b.top >= c[i].top - 5 &&
                b.bottom <= c[i].bottom + 5,
            ),
            k: z.querySelector("#insp-zoom-k").textContent,
            top: c[0]?.top ?? 0,
            paneBottom: box("#insp-scroll").b,
            readTop: box("#insp-read").t,
            pressed: [...d.querySelectorAll('.diff[aria-pressed="true"] .small')].map(
              (x) => x.textContent,
            ),
          };
        })(),
      };
    });
    ok(
      `${tag}: one compare form (${form}), one switch, no tabs`,
      s.switches === 1 &&
        s.tabs === 0 &&
        !s.handle &&
        (form === "side"
          ? s.sideBySide && s.views === "" && s.shown === ".pane-design,.pane-run"
          : s.overlaid && s.views === "Design:false,Run:true" && s.shown === ".pane-run"),
      JSON.stringify([s.switches, s.tabs, s.sideBySide, s.overlaid, s.handle, s.views, s.shown]),
    );
    ok(
      `${tag}: opens on the whole run, never a half-and-half splice; the screenshot is not cropped by the stage`,
      s.shown.includes(".pane-run") && (w < 600 || s.crop <= 1),
      `crop ${s.crop}px`,
    );
    ok(
      `${tag}: the difference rows add up to the number of outlines, and the heading and reading line give that number`,
      s.rows.reduce((a, b) => a + b, 0) === s.outlines &&
        s.diffHead === `Differences: ${s.outlines} texts`,
      `${s.rows.join("+")} vs ${s.outlines}, ${s.diffHead}`,
    );
    ok(
      `${tag}: modal, labelled by its position, page scroll locked, right tab behind`,
      s.modal && s.label === s.pos && s.pageScrollLocked && s.selectedTab === r.task,
    );
    eq(
      `${tag}: position reads page, setup, model, run n of 5`,
      s.pos,
      `${taskLabel(r.task)} · ${facts.setupLabels[r.setup]} · Sonnet · run ${r.rep} of 5`,
    );
    ok(`${tag}: no "n / 240" counter`, !/\d+\s*\/\s*240/.test(s.text));
    ok(
      `${tag}: differences are on by default for a run that did not match; outlines only, no connector lines`,
      s.on && s.outlines > 0 && s.lines === 0 && s.svgHidden,
      `${s.outlines} outlines`,
    );
    eq(`${tag}: outline colour is the fixed screenshot mark`, s.stroke, "rgb(224, 58, 30)");
    ok(
      `${tag}: the switch sits above the image, not in the rail`,
      s.switchAbove && !s.switchInRail,
    );
    const auto = w >= 1100; // with the rail beside the stage, the first difference opens selected and close up
    ok(
      `${tag}: a polite reading line under the stage`,
      s.live === "polite" &&
        (auto
          ? /^“.+” is /.test(s.read)
          : s.read.startsWith(`${s.outlines} texts differ from the design`)),
      s.read,
    );
    if (auto) {
      const z = s.zoom;
      ok(
        `${tag}: opens on the first difference, selected, its row at 1 of n`,
        s.zoom.pressed.length === 1 && s.zoom.pressed[0] === `1 of ${s.rows[0]}`,
        JSON.stringify(s.zoom.pressed),
      );
      ok(
        `${tag}: a close-up of it under the screenshots, design and run at one size, outlines inside, scale named`,
        z.display === "grid" &&
          z.has &&
          z.w[0] === z.w[1] &&
          z.w[0] >= 400 &&
          z.h[0] === z.h[1] &&
          z.h[0] >= 200 &&
          z.inside &&
          /^(actual size|\d+% of actual size)$/.test(z.k) &&
          z.top > z.paneBottom &&
          z.readTop >= z.top + z.h[0] - 1,
        JSON.stringify(z),
      );
    } else eq(`${tag}: no close-up below 1100px`, s.zoom.display, "none");
    eq(`${tag}: verdict sentence`, s.verdict, "Failed on layout and accessibility.");
    ok(
      `${tag}: fidelity is printed one way, to three places`,
      s.rail.includes(`Fidelity ${r.fidelity.score}, needs ${THRESHOLD.toFixed(2)}`) &&
        !s.rail.includes(`(${r.fidelity.score.toFixed(2)},`),
      String(r.fidelity.score),
    );
    ok(
      `${tag}: the verdict is on the first screen`,
      label === "landscape" || s.verdictBottom <= s.vh,
      `${Math.round(s.verdictBottom)} of ${s.vh}`,
    );
    ok(
      `${tag}: rail lists every issue, the four checks, cost, time and the run ID`,
      r.issues.every((i) => i.kind === "look" || s.rail.includes(i.text.replace(/`/g, ""))) &&
        ["Builds", "Clean code", "Matches the design", "No new accessibility problems"].every((x) =>
          s.rail.includes(x),
        ) &&
        s.rail.includes(`$${r.costUsd.toFixed(2)}`) &&
        s.rail.includes(`${r.seconds} s`) &&
        s.rail.includes(r.id),
    );
    ok(`${tag}: screenshots are not filtered`, /^(none,?)+$/.test(s.imgFilter));
    if (w >= 1100)
      ok(`${tag}: 360px rail; images at one scale`, s.railW === 360 && s.idShown, `${s.railW}`);
    if (label === "laptop")
      ok(
        `${tag}: side by side with the rail below; each pane at least 440px`,
        s.runW >= 440 && s.railW > 900,
        `${s.runW} ${s.railW}`,
      );
    if (label === "wide") ok(`${tag}: dialog content caps at 2200px`, s.inW === 2200, `${s.inW}`);
    if (w < 600) {
      const b = await page.evaluate(() => {
        const x = document.querySelector("#insp-scroll").getBoundingClientRect();
        return [x.width, x.height, innerWidth];
      });
      ok(
        `${tag}: stage is a 16:10 box; steps are in a bottom bar; run ID moves to the rail`,
        s.footer &&
          s.headerSteps === 0 &&
          !s.idShown &&
          Math.abs(b[0] / b[1] - 1.6) < 0.02 &&
          Math.abs(b[0] - w) < 1,
        JSON.stringify([s.footer, s.headerSteps, s.idShown, b]),
      );
    } else ok(`${tag}: steps are in the header`, !s.footer && s.headerSteps === 2);
    const over = await overflow(page);
    ok(`${tag}: no horizontal overflow`, over.length === 0, over.join(" | "));
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("#insp button, #insp a")]
        .filter((e) => e.getClientRects().length)
        .map((e) => {
          const b = e.getBoundingClientRect();
          return b.width < 43.5 || b.height < 43.5
            ? `${e.className || e.textContent} ${Math.round(b.width)}×${Math.round(b.height)}`
            : null;
        })
        .filter(Boolean),
    );
    ok(`${tag}: every control is at least 44 by 44px`, small.length === 0, small.join(" | "));

    // select a difference from the list
    await page.locator("#insp .diff").first().click();
    await page.waitForTimeout(500);
    const sel = await page.evaluate(() => {
      const d = document.querySelector("#insp");
      const vis = (e) =>
        !!e && getComputedStyle(e).display !== "none" && e.classList.contains("on");
      return {
        n: d.querySelectorAll(".mk-g.sel").length,
        dim: getComputedStyle(d.querySelector(".mk-g:not(.sel)")).opacity,
        width: getComputedStyle(d.querySelector(".mk-g.sel .mk-o")).strokeWidth,
        read: d.querySelector("#insp-read").textContent,
        row: d.querySelector(".diff").textContent,
        refOnDesign: vis(d.querySelector(".pane-design .mk-ref")),
        refOnRun: vis(d.querySelector(".pane-run .mk-ref")),
        refStroke: getComputedStyle(d.querySelector(".mk-ref")).stroke,
      };
    });
    ok(
      `${tag}: one selected difference; the rest drop to 35%; dashed outline on the design`,
      sel.n === 1 &&
        sel.dim === "0.35" &&
        sel.width === "2px" &&
        sel.refOnDesign &&
        !sel.refOnRun &&
        sel.refStroke === "rgb(17, 19, 18)",
      JSON.stringify(sel),
    );
    ok(
      `${tag}: the reading line describes it; the row counts through its texts`,
      /^“.+” is \d+px (left|right) of/.test(sel.read) &&
        new RegExp(`${auto ? 2 : 1} of ${s.rows[0]}$`).test(sel.row),
      `${sel.read} / ${sel.row}`,
    );
    await page.screenshot({ path: path.join(SHOTS, `insp-${label}-selected-${scheme}.png`) });
    if (scheme === "light" && ["desktop", "mobile", "laptop"].includes(label))
      await axe(page, `${tag} (difference selected)`, "#insp");
    await page.locator("#insp .diff").first().click();
    await page.waitForTimeout(300);
    ok(
      `${tag}: activating the row again moves to its next text; still one selected`,
      await page.evaluate(
        (k) =>
          document.querySelectorAll("#insp .mk-g.sel").length === 1 &&
          new RegExp(`${k} of \\d`).test(document.querySelector("#insp .diff").textContent),
        auto ? 3 : 2,
      ),
    );
    if (auto) {
      const before = await page.evaluate(
        () => document.querySelector("#insp-zoom .zoom-run .zoom-p").style.transform,
      );
      await page.locator("#insp .diff").nth(1).click();
      await page.waitForTimeout(400);
      const after = await page.evaluate(() => {
        const z = document.querySelector("#insp-zoom");
        const c = z.querySelector(".zoom-run").getBoundingClientRect(),
          o = z.querySelector(".zoom-run .zoom-o").getBoundingClientRect();
        return {
          t: z.querySelector(".zoom-run .zoom-p").style.transform,
          inside:
            o.left >= c.left - 5 &&
            o.right <= c.right + 5 &&
            o.top >= c.top - 5 &&
            o.bottom <= c.bottom + 5,
        };
      });
      ok(
        `${tag}: choosing another difference moves the close-up to it`,
        after.t !== before && after.inside,
        JSON.stringify({ before, ...after }),
      );
    }
    await page.keyboard.press("Escape");
    ok(
      `${tag}: Escape clears the selection first`,
      await page.evaluate(
        () =>
          document.querySelector("#insp").open &&
          document.querySelectorAll("#insp .mk-g.sel").length === 0,
      ),
    );
    // switch off
    await page.locator("#insp-diff").click();
    await page.waitForTimeout(400);
    ok(
      `${tag}: switching differences off hides every outline`,
      await page.evaluate(
        () =>
          [...document.querySelectorAll("#insp .mk-g")].every(
            (g) => getComputedStyle(g).opacity === "0",
          ) && document.querySelector("#insp-diff").getAttribute("aria-checked") === "false",
      ),
    );
    await page.screenshot({ path: path.join(SHOTS, `insp-${label}-plain-${scheme}.png`) });

    if (form === "toggle") {
      // one image at a time, flipped in place
      const state = () =>
        page.evaluate(() => {
          const d = document.querySelector("#insp");
          const v = (x) => getComputedStyle(d.querySelector(x)).visibility === "visible";
          const a = d.querySelector("#insp-run").getBoundingClientRect(),
            b = d.querySelector("#insp-design").getBoundingClientRect();
          return `${v(".pane-design") ? "design" : ""}${v(".pane-run") ? "run" : ""} ${[...d.querySelectorAll(".vw-b")].map((x) => x.getAttribute("aria-pressed")).join()} ${Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1} ${location.hash}`;
        });
      await page.locator('#insp .vw-b[data-view="design"]').click();
      const onDesign = await state();
      await page.screenshot({ path: path.join(SHOTS, `insp-${label}-design-${scheme}.png`) });
      await page.locator('#insp .vw-b[data-view="run"]').focus();
      await page.keyboard.press("Enter");
      const onRun = await state();
      eq(
        `${tag}: Design and Run flip the image in place, by pointer and by keyboard, without stepping runs`,
        `${onDesign} | ${onRun}`,
        `design true,false true #/run/${EXAMPLE} | run false,true true #/run/${EXAMPLE}`,
      );
      await page.locator('#insp .vw-b[data-view="design"]').click();
      await page.locator("#insp .diff").first().click();
      ok(
        `${tag}: choosing a difference returns to the run, where the outlines are`,
        (await state()).startsWith("run "),
      );
      await page.keyboard.press("Escape");
    }

    // a passing run, and a tall page
    await page.evaluate((id) => {
      history.replaceState(history.state, "", `#/run/${id}`);
      dispatchEvent(new PopStateEvent("popstate"));
    }, PASSING);
    await page.waitForFunction(
      (id) => document.querySelector("#insp-id").textContent === id,
      PASSING,
    );
    await page.waitForTimeout(500);
    const pass = await page.evaluate(() => ({
      verdict: document.querySelector("#insp-verdict").textContent,
      disabled: document.querySelector("#insp-diff").disabled,
      note: document.querySelector("#insp-diff-note").textContent,
      fails: document.querySelectorAll("#insp .checks .c:not(.p)").length,
      diffs: document.querySelectorAll("#insp .diff").length,
    }));
    eq(
      `${tag}: a passing run`,
      JSON.stringify(pass),
      JSON.stringify({
        verdict: "Passed all four checks.",
        disabled: true,
        note: "No differences recorded",
        fails: 0,
        diffs: 0,
      }),
    );
    await page.screenshot({ path: path.join(SHOTS, `insp-${label}-passed-${scheme}.png`) });
    if (label === "desktop" && scheme === "light") {
      await page.evaluate((id) => {
        history.replaceState(history.state, "", `#/run/${id}`);
        dispatchEvent(new PopStateEvent("popstate"));
      }, PASSING_WITH_DIFFS);
      await page.waitForFunction(
        (id) =>
          document.querySelector("#insp-id").textContent === id &&
          !document.querySelector("#insp-diff").disabled,
        PASSING_WITH_DIFFS,
      );
      await page.waitForTimeout(300);
      eq(
        `${tag}: a passing run with recorded differences has them off by default`,
        await page.evaluate(
          () =>
            `${document.querySelector("#insp-diff").getAttribute("aria-checked")} ${getComputedStyle(document.querySelector("#insp .mk-g")).opacity}`,
        ),
        "false 0",
      );
    }
    if (["desktop", "mobile", "laptop"].includes(label)) {
      await page.evaluate((id) => {
        history.replaceState(history.state, "", `#/run/${id}`);
        dispatchEvent(new PopStateEvent("popstate"));
      }, TALL);
      await page.waitForFunction(
        (id) => document.querySelector("#insp-id").textContent === id,
        TALL,
      );
      await page.waitForFunction(
        () => document.querySelector("#insp-diff").getAttribute("aria-checked") === "true",
      );
      await page.evaluate(() => document.querySelector("#insp-scroll").scrollTo(0, 500));
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(SHOTS, `insp-${label}-tall-${scheme}.png`) });
      const tall = await page.evaluate(() => {
        const sc = document.querySelector("#insp-scroll");
        const a = document.querySelector("#insp-run").getBoundingClientRect(),
          b = document.querySelector("#insp-design").getBoundingClientRect();
        return {
          y: sc.scrollTop,
          together: Math.abs(a.top - b.top) < 1,
          focusable: sc.tabIndex === 0,
        };
      });
      ok(
        `${tag}: a tall page scrolls inside the stage, design and run together`,
        tall.y > 0 && tall.together && tall.focusable,
        JSON.stringify(tall),
      );
    }
    ok(
      `${tag}: no console errors or failed requests`,
      errors.length === 0,
      errors.slice(0, 3).join(" | "),
    );
    await ctx.close();
  }
}

{
  // the code is committed to the repository; the event logs are served with the site
  const prefix = `${facts.repo}/blob/main/`;
  ok(
    "every run's code link points at its page in the repository",
    runs.every(
      (r) =>
        r.codeUrl.startsWith(prefix) &&
        r.codeUrl.includes(`/${r.id}/`) &&
        r.codeUrl.endsWith(`/${r.task}.tsx`),
    ),
  );
  ok(
    "every log link is the run's own log on this site, or there is none",
    runs.every((r) => r.logUrl === null || r.logUrl === `logs/${r.id}.stream.jsonl.gz`),
  );
  const logged = sorted.find((r) => r.logUrl);
  const unlogged = sorted.find((r) => !r.logUrl);
  const { ctx, page } = await open({ w: 1440, h: 900 }, `#/run/${logged.id}`);
  await page.waitForSelector("dialog.insp[open]");
  const links = () =>
    page
      .locator("#insp .links a")
      .evaluateAll((as) => as.map((a) => ({ text: a.textContent, href: a.href })));
  const withLog = await links();
  eq(
    "a run with a log links to its code and its log",
    withLog.map((l) => l.text).join(" "),
    "Code Log",
  );
  const response = await page.request.get(withLog[1].href);
  const firstEvent = response.ok()
    ? JSON.parse(
        gunzipSync(await response.body())
          .toString("utf8")
          .split("\n")[0],
      )
    : null;
  ok(
    "the log is served by the site and is the run's event stream",
    firstEvent?.type === "system" && firstEvent?.subtype === "init",
    `${response.status()} ${withLog[1].href}`,
  );
  await page.evaluate((id) => {
    location.hash = `#/run/${id}`;
  }, unlogged.id);
  await page.waitForFunction(
    (id) => document.querySelector("#insp-id")?.textContent === id,
    unlogged.id,
  );
  eq(
    "a pilot run, which kept no log, shows no Log link",
    (await links()).map((l) => l.text).join(" "),
    "Code",
  );
  await ctx.close();
}

/* ── 7. Inspector keyboard, history and touch ──────────────────────────────────────────────────── */
console.log("\nInspector flow");
{
  const { ctx, page, errors } = await open({ w: 1440, h: 900 });
  await settle(page);
  const pg = sorted.filter((r) => r.task === "PricingGrid");
  const start = pg.find((r) => r.setup === "rules" && r.model === "sonnet" && r.rep === 2);
  await page.locator(`#gal-rows .t[data-run="${start.id}"]`).click();
  await page.waitForSelector("dialog.insp[open]");
  await page.waitForTimeout(700);
  ok(
    "focus moves into the dialog",
    await page.evaluate(() => document.querySelector("#insp").contains(document.activeElement)),
  );
  let trapped = true;
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Tab");
    trapped &&= await page.evaluate(
      () =>
        document.querySelector("#insp").contains(document.activeElement) ||
        document.activeElement === document.body,
    );
  }
  ok("focus stays inside the dialog over 24 tabs", trapped);
  const ring = await page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll(
      "#insp button:not(:disabled), #insp a, #insp [tabindex='0']",
    )) {
      if (!el.getClientRects().length) continue;
      el.focus();
      const cs = getComputedStyle(el);
      if (
        !el.matches(":focus-visible") ||
        cs.outlineStyle === "none" ||
        parseFloat(cs.outlineWidth) < 2
      )
        bad.push(el.className || el.tagName);
    }
    return bad;
  });
  ok(
    "every focusable control in the inspector shows a 2px focus ring",
    ring.length === 0,
    ring.join(" "),
  );
  await page.evaluate(() => document.querySelector("#insp").focus());
  await page.keyboard.press("ArrowRight");
  eq(
    "Right steps to the next run",
    await page.evaluate(() => location.hash),
    `#/run/${sorted[sorted.indexOf(start) + 1].id}`,
  );
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowDown");
  eq(
    "Down moves to the same model and run in the next setup",
    await page.evaluate(() => location.hash),
    `#/run/${pg.find((r) => r.setup === "render" && r.model === "sonnet" && r.rep === 2).id}`,
  );
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  eq(
    "Up moves to the previous setup",
    await page.evaluate(() => location.hash),
    `#/run/${pg.find((r) => r.setup === "bare" && r.model === "sonnet" && r.rep === 2).id}`,
  );
  await page.keyboard.press("ArrowUp");
  eq(
    "Up stops at the first setup",
    await page.evaluate(() => document.querySelector("#insp-pos").textContent),
    "Pricing grid · No rules · Sonnet · run 2 of 5",
  );
  // clicking outlines selects one at a time
  await page.evaluate((id) => {
    history.replaceState(history.state, "", `#/run/${id}`);
    dispatchEvent(new PopStateEvent("popstate"));
  }, EXAMPLE);
  await page.waitForFunction(
    () => document.querySelector("#insp-diff").getAttribute("aria-checked") === "true",
  );
  await page.waitForTimeout(500);
  const opened = await page.evaluate(() => [
    Number(document.querySelector("#insp .mk-g.sel")?.dataset.i ?? -1),
    document.querySelector("#insp-zoom").classList.contains("has"),
  ]);
  ok(
    "a failed run opens with its first difference selected and shown close up",
    opened[0] >= 0 && opened[1],
    JSON.stringify(opened),
  );
  const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== opened[0]);
  await page.locator("#insp .mk-g .mk-hit").nth(others[0]).click({ force: true });
  const one = await page.evaluate(() =>
    [
      document.querySelectorAll("#insp .mk-g.sel").length,
      document.querySelector("#insp-read").textContent,
    ].join(" "),
  );
  await page.locator("#insp .mk-g .mk-hit").nth(others[3]).click({ force: true });
  const two = await page.evaluate(() =>
    [
      document.querySelectorAll("#insp .mk-g.sel").length,
      document.querySelector("#insp-read").textContent,
    ].join(" "),
  );
  ok(
    "clicking outlines selects one at a time and reads it out",
    one.startsWith("1 “") && two.startsWith("1 “") && one !== two,
    `${one} / ${two}`,
  );
  await page.keyboard.press("Escape");
  ok(
    "the first Escape clears the selection and keeps the dialog",
    await page.evaluate(
      () =>
        document.querySelector("#insp").open &&
        document.querySelectorAll("#insp .mk-g.sel").length === 0,
    ),
  );
  await page.locator('#insp .in-nav [data-step="1"]').click();
  const now = await page.evaluate(() => location.hash.replace("#/run/", ""));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(700);
  eq(
    "after stepping, Escape returns focus to the thumbnail of the run last shown",
    await page.evaluate(() => document.activeElement?.dataset.run),
    now,
  );
  ok(
    "Escape clears the run from the URL and releases the page scroll",
    await page.evaluate(
      () =>
        !location.hash.startsWith("#/run/") &&
        getComputedStyle(document.documentElement).overflowY !== "hidden",
    ),
  );
  // the difference list is exact: a row steps through as many texts as it counts, all of its own kind
  for (const id of runs
    .filter((r) => stateOf(r) === "look")
    .filter((_, i) => i % 9 === 0)
    .map((r) => r.id)
    .concat("PricingGrid-bare-opus-1")) {
    await page.evaluate((id) => {
      history.pushState({ insp: true }, "", `#/run/${id}`);
      dispatchEvent(new PopStateEvent("popstate"));
    }, id);
    await page.waitForFunction(
      (id) =>
        document.querySelector("#insp-id").textContent === id &&
        document.querySelector("#insp-diff").getAttribute("aria-checked") === "true",
      id,
    );
    const bad = await page.evaluate(() => {
      const d = document.querySelector("#insp");
      const out = [];
      // clear the selection made on opening, so each row starts at 1 of n
      d.querySelector(".mk-g.sel")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      if (d.querySelector(".mk-g.sel")) out.push("the opening selection did not clear");
      const outlines = d.querySelectorAll(".pane-run .mk-g").length;
      const rows = [...d.querySelectorAll(".diff")];
      const seen = new Set();
      let sum = 0;
      for (const row of rows) {
        const n = parseInt(row.lastElementChild.textContent);
        const label = row.firstElementChild.textContent;
        sum += n;
        for (let k = 1; k <= n; k++) {
          row.click();
          if (row.lastElementChild.textContent !== `${k} of ${n}`)
            out.push(`${label}: step ${k} reads ${row.lastElementChild.textContent}`);
          seen.add(d.querySelector(".mk-g.sel").dataset.i);
          const read = d.querySelector("#insp-read").textContent;
          const m = /^Text shifted (\d+)px (left|right|up|down)$/.exec(label);
          if (
            m &&
            !read.includes(
              `${m[1]}px ${{ left: "left of", right: "right of", up: "above", down: "below" }[m[2]]}`,
            )
          )
            out.push(`${label}: ${read}`);
        }
        if (rows.filter((r) => r.getAttribute("aria-pressed") === "true").length !== 1)
          out.push(`${label}: more than one row marked`);
      }
      if (sum !== outlines || seen.size !== outlines)
        out.push(`rows add up to ${sum}, steps reach ${seen.size}, outlines ${outlines}`);
      if (
        !d
          .querySelector(".diffs h4")
          .textContent.endsWith(` ${outlines} ${outlines === 1 ? "text" : "texts"}`)
      )
        out.push(d.querySelector(".diffs h4").textContent);
      if (rows.length > 6) out.push(`${rows.length} rows`);
      return out;
    });
    ok(
      `${id}: difference rows, steps, heading and outlines agree`,
      bad.length === 0,
      bad.slice(0, 3).join(" | "),
    );
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("#insp").open);
    await page.waitForTimeout(450);
  }
  {
    const codeOnly = runs.find((r) => stateOf(r) === "code" && marksOf(r.id) === 0);
    await page.evaluate((id) => {
      history.pushState({ insp: true }, "", `#/run/${id}`);
      dispatchEvent(new PopStateEvent("popstate"));
    }, codeOnly.id);
    await page.waitForFunction(
      (id) => document.querySelector("#insp-id").textContent === id,
      codeOnly.id,
    );
    await page.waitForTimeout(400);
    eq(
      "a run that fails only on code says so and links to the code from the failed check",
      await page.evaluate(() =>
        [
          document.querySelector("#insp-verdict").textContent,
          document.querySelector("#insp-diff-note").textContent,
          document.querySelector("#insp .checks .why-link")?.getAttribute("href"),
        ].join(" | "),
      ),
      `Failed on code rules. | It matches the design. The failure is in the code. | ${codeOnly.codeUrl}`,
    );
    await page.screenshot({ path: path.join(SHOTS, "insp-desktop-code-only-light.png") });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("#insp").open);
    await page.waitForTimeout(450);
  }
  // ends of the order
  await page.evaluate((id) => {
    history.pushState({ insp: true }, "", `#/run/${id}`);
    dispatchEvent(new PopStateEvent("popstate"));
  }, sorted[0].id);
  await page.waitForSelector("dialog.insp[open]");
  ok(
    "Previous is disabled on the first run",
    await page.evaluate(
      () =>
        document.querySelector('#insp [data-step="-1"]').disabled &&
        !document.querySelector('#insp [data-step="1"]').disabled,
    ),
  );
  await page.evaluate((id) => {
    history.replaceState(history.state, "", `#/run/${id}`);
    dispatchEvent(new PopStateEvent("popstate"));
  }, sorted.at(-1).id);
  await page.waitForFunction(
    (id) => document.querySelector("#insp-id").textContent === id,
    sorted.at(-1).id,
  );
  ok(
    "Next is disabled on the last run",
    await page.evaluate(() => document.querySelector('#insp .in-nav [data-step="1"]').disabled),
  );
  // Back, Forward, the close button
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  ok("browser Back closes the inspector", true);
  await page.goForward();
  await page.waitForSelector("dialog.insp[open]");
  ok("browser Forward reopens it", true);
  await page.waitForTimeout(500);
  await page.locator("#insp [data-close]").click();
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  ok("the close button closes it", true);
  // links that open runs
  await page.waitForTimeout(600);
  await page.locator(".code-h a").first().click();
  await page.waitForSelector("dialog.insp[open]");
  eq(
    "“Open this run” opens the excerpt's run",
    await page.evaluate(() => location.hash),
    `#/run/${facts.findings.faqs.hackExcerpt.run}`,
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(600);
  ok(
    "and focus returns to that link",
    await page.evaluate(() => document.activeElement?.matches(".code-h a")),
  );
  // theme toggle
  await page.evaluate(() => scrollTo(0, 0));
  const t0 = await page.evaluate(() =>
    [
      document.querySelector("#theme").getAttribute("aria-label"),
      document.querySelector("#theme").getAttribute("aria-pressed"),
    ].join(),
  );
  await page.locator("#theme").click();
  const t1 = await page.evaluate(() =>
    [
      document.querySelector("#theme").getAttribute("aria-label"),
      document.querySelector("#theme").getAttribute("aria-pressed"),
      document.documentElement.dataset.theme,
      getComputedStyle(document.body).backgroundColor,
    ].join(),
  );
  eq(
    "theme toggle: label, pressed state and scheme",
    `${t0} | ${t1}`,
    "Switch to dark theme,false | Switch to light theme,true,dark,rgb(15, 17, 16)",
  );
  await page.reload();
  eq(
    "theme choice survives a reload",
    await page.evaluate(() => document.documentElement.dataset.theme),
    "dark",
  );
  ok(
    "inspector flow: no console errors or failed requests",
    errors.length === 0,
    errors.slice(0, 3).join(" | "),
  );
  await ctx.close();
}
{
  // cold deep links under the subpath
  const { ctx, page, errors } = await open({ w: 1440, h: 900 }, `#/run/${EXAMPLE}`);
  await page.waitForSelector("dialog.insp[open]");
  eq(
    "deep link opens the inspector on a cold load",
    await page.locator("#insp-id").textContent(),
    EXAMPLE,
  );
  ok(
    "the hero fill is skipped at an inspector route",
    await page.evaluate(() => !/wait|fill/.test(document.querySelector("#chart-hero").className)),
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await page.waitForTimeout(600);
  eq(
    "after a deep link, closing lands on the gallery tab of that page",
    await page.evaluate(() => `${document.activeElement?.id} ${location.hash}`),
    "tab-ProductDetails #/runs/ProductDetails",
  );
  await page.evaluate(() => {
    location.hash = "#/run/does-not-exist";
  });
  await page.waitForTimeout(400);
  eq(
    "an unknown run falls back to the top without an error",
    await page.evaluate(() => `${document.querySelector("#insp").open} ${location.hash}`),
    "false #top",
  );
  await page.evaluate(() => {
    location.hash = "#/nowhere";
  });
  await page.waitForTimeout(300);
  eq("an unknown route falls back to the top", await page.evaluate(() => location.hash), "#top");
  ok("deep links: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
  const b = await open({ w: 1440, h: 900 }, "#/runs/FAQs");
  await b.page.waitForTimeout(1500);
  eq(
    "#/runs/<task> selects that tab and scrolls to the gallery",
    await b.page.evaluate(
      () =>
        `${document.querySelector("[role=tab][aria-selected=true]").dataset.task} ${Math.abs(document.querySelector("#runs").getBoundingClientRect().top) < 60}`,
    ),
    "FAQs true",
  );
  await b.ctx.close();
  const c = await open({ w: 1440, h: 900 }, "#method");
  await c.page.waitForTimeout(1500);
  ok(
    "plain anchors work on a cold load",
    await c.page.evaluate(
      () => Math.abs(document.querySelector("#method").getBoundingClientRect().top) < 60,
    ),
  );
  await c.ctx.close();
}
{
  // touch: tap a thumbnail, swipe between runs
  const { ctx, page } = await open({ w: 390, h: 844, touch: true });
  await settle(page);
  const t = page.locator("#gal-rows .t").first();
  await t.scrollIntoViewIfNeeded();
  await t.tap();
  await page.waitForSelector("dialog.insp[open]");
  await page.waitForTimeout(700);
  ok(
    "phone: a tap opens the inspector on the run, with the Design and Run buttons",
    await page.evaluate(
      () =>
        document.querySelector("#insp .vw-b").getClientRects().length > 0 &&
        document.querySelector("#insp").dataset.view === "run",
    ),
  );
  const sb = await page.locator("#insp-scroll").boundingBox();
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  const swipe = async (x0, x1) => {
    const y = sb.y + sb.height / 2;
    await touch("touchStart", x0, y);
    for (let i = 1; i <= 5; i++) await touch("touchMove", x0 + ((x1 - x0) * i) / 5, y + i);
    await touch("touchEnd");
    await page.waitForTimeout(200);
    return page.evaluate(() => document.querySelector("#insp-pos2").textContent);
  };
  const fwd = await swipe(sb.x + sb.width - 60, sb.x + 60);
  const back = await swipe(sb.x + 60, sb.x + sb.width - 60);
  eq(
    "phone: a sideways swipe on the image steps through the runs",
    `${fwd} | ${back}`,
    "No rules · Sonnet · run 2 of 5 | No rules · Sonnet · run 1 of 5",
  );
  await page.locator('#insp .in-foot [data-step="1"]').tap();
  eq(
    "phone: the bottom bar steps runs",
    await page.evaluate(() => document.querySelector("#insp-pos2").textContent),
    "No rules · Sonnet · run 2 of 5",
  );
  await page.locator("#insp [data-close]").tap();
  await page.waitForFunction(() => !document.querySelector("#insp").open);
  await ctx.close();
}

/* ── 8. Targets and focus on the page ──────────────────────────────────────────────────────────── */
console.log("\nTargets and focus");
for (const [w, h, touch] of [
  [390, 844, true],
  [1440, 900, false],
]) {
  const { ctx, page } = await open({ w, h, touch });
  await settle(page);
  await page.evaluate(() => (document.querySelector(".by-page").open = true));
  await page.keyboard.press("Tab"); // keyboard modality, so script focus shows the ring
  await page.addStyleTag({ content: "*{transition:none!important}" }); // read the ring's end state, not the start of its 120ms fade
  const res = await page.evaluate(() => {
    const small = [];
    const noRing = [];
    for (const el of document.querySelectorAll(
      "main a, main button, main summary, header a, header button, footer a, main [tabindex='0']",
    )) {
      if (!el.getClientRects().length) continue;
      const b = el.getBoundingClientRect();
      const inline =
        el.tagName === "A" &&
        el.closest("p, figcaption, dd, li") &&
        !(innerWidth < 600 && el.closest(".foot")) &&
        !el.matches(".t, .crop-link");
      if (!inline && !el.matches("pre") && (b.width < 43.5 || b.height < 43.5))
        small.push(
          `${el.className || el.textContent.trim().slice(0, 20)} ${Math.round(b.width)}×${Math.round(b.height)}`,
        );
      el.focus({ preventScroll: true });
      const target = el.matches(".t") ? el.querySelector("img") : el;
      const cs = getComputedStyle(target);
      if (
        document.activeElement !== el ||
        cs.outlineStyle === "none" ||
        parseFloat(cs.outlineWidth) < 2 ||
        cs.outlineColor === "rgba(0, 0, 0, 0)"
      )
        noRing.push(el.className || el.textContent.trim().slice(0, 20));
    }
    return { small, noRing };
  });
  ok(
    `${w}: every control is at least 44 by 44px (links inside sentences excepted)`,
    res.small.length === 0,
    res.small.slice(0, 6).join(" | "),
  );
  if (!touch)
    ok(
      `${w}: every focusable element shows a 2px focus ring`,
      res.noRing.length === 0,
      res.noRing.slice(0, 6).join(" | "),
    );
  await ctx.close();
}

/* ── 9. Reduced motion ─────────────────────────────────────────────────────────────────────────── */
console.log("\nReduced motion");
{
  const early = `new MutationObserver(() => { const c = document.querySelector("#chart-hero"); if (c && window.__first === undefined) window.__first = { cls: c.className, bg: getComputedStyle(c.querySelector(".c.p")).backgroundColor }; }).observe(document, { childList: true, subtree: true });`;
  const { ctx, page, errors } = await open({ w: 1440, h: 900, reduced: true, early });
  const state = await page.evaluate(() => {
    const d = document.createElement("i");
    d.style.color = "var(--ink)";
    document.body.append(d);
    const ink = getComputedStyle(d).color;
    d.remove();
    const all = [...document.querySelectorAll("body *")];
    return {
      first: window.__first,
      ink,
      cls: document.querySelector("#chart-hero").className,
      slow: all.filter(
        (e) =>
          getComputedStyle(e)
            .transitionDuration.split(",")
            .some((x) => parseFloat(x) > 0) || getComputedStyle(e).animationName !== "none",
      ).length,
      smooth: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });
  ok(
    "reduced motion: the hero is filled when it first appears",
    state.first &&
      !/wait|fill/.test(state.first.cls) &&
      state.first.bg === state.ink &&
      !/wait|fill/.test(state.cls),
    JSON.stringify(state.first),
  );
  eq(
    "reduced motion: no transition, no animation, no smooth scrolling",
    `${state.slow} ${state.smooth}`,
    "0 auto",
  );
  await page.screenshot({ path: path.join(SHOTS, "reduced-1440-fold.png") });
  await page.locator("#gal-rows .t").nth(11).scrollIntoViewIfNeeded();
  await page.locator("#gal-rows .t").nth(11).click();
  await page.waitForSelector("dialog.insp[open]");
  ok(
    "reduced motion: the inspector opens at once, differences drawn without a stagger",
    await page.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 300));
      const g = [...document.querySelectorAll("#insp .mk-g")];
      return (
        g.length > 0 &&
        g.every(
          (x) =>
            getComputedStyle(x).opacity ===
              (x.classList.contains("sel") || !x.closest(".has-sel") ? "1" : "0.35") &&
            getComputedStyle(x)
              .transitionDelay.split(",")
              .every((v) => parseFloat(v) === 0),
        )
      );
    }),
  );
  await page.screenshot({ path: path.join(SHOTS, "reduced-inspector.png") });
  await page.keyboard.press("Escape");
  eq(
    "reduced motion: Escape returns focus at once",
    await page.evaluate(
      () =>
        `${document.querySelector("#insp").open} ${document.activeElement?.matches("#gal-rows .t")}`,
    ),
    "false true",
  );
  ok(
    "reduced motion: no console errors or failed requests",
    errors.length === 0,
    errors.slice(0, 3).join(" | "),
  );
  await ctx.close();
}
{
  // with motion: the fill is CSS-driven, 18ms apart, and ends on the data
  const { ctx, page } = await open({ w: 1440, h: 900 });
  const m = await page.evaluate(() => {
    const cs = [...document.querySelectorAll("#chart-hero.fill .row:nth-child(3) .c.p")].map((c) =>
      getComputedStyle(c),
    );
    return {
      n: cs.length,
      name: cs[0]?.animationName,
      dur: cs[0]?.animationDuration,
      d1: cs[1]?.animationDelay,
      last: cs.at(-1)?.animationDelay,
      iter: cs[0]?.animationIterationCount,
    };
  });
  eq(
    "hero fill: 120ms per cell, 18ms apart, once, ending near 950ms",
    JSON.stringify(m),
    JSON.stringify({
      n: facts.pooled.render.pass,
      name: "fill",
      dur: "0.12s",
      d1: "0.018s",
      last: `${((facts.pooled.render.pass - 1) * 18) / 1000}s`,
      iter: "1",
    }),
  );
  const io = await page.evaluate(() => typeof IntersectionObserver);
  ok(
    "no scroll-triggered reveals (the bundle uses no IntersectionObserver)",
    !readdirSync(path.join(DIST, "assets"))
      .filter((f) => f.endsWith(".js"))
      .some((f) =>
        /IntersectionObserver|requestAnimationFrame\([^)]*count/i.test(
          readFileSync(path.join(DIST, "assets", f), "utf8"),
        ),
      ) && io === "function",
  );
  await ctx.close();
}

/* ── 10. Budgets and build ─────────────────────────────────────────────────────────────────────── */
console.log("\nBudgets");
{
  const assets = readdirSync(path.join(DIST, "assets"));
  const gz = (f) => gzipSync(readFileSync(path.join(DIST, "assets", f))).length;
  const js = assets.filter((f) => f.endsWith(".js")).reduce((n, f) => n + gz(f), 0);
  ok("JavaScript is under 90 KB gzipped", js < 90_000, `${(js / 1000).toFixed(1)} KB`);
  const css = readFileSync(
    path.join(
      DIST,
      "assets",
      assets.find((f) => f.endsWith(".css")),
    ),
    "utf8",
  );
  const fonts = assets.filter((f) => f.endsWith(".woff2"));
  ok(
    "fonts are two self-hosted Latin woff2 files with font-display: swap",
    fonts.length === 2 &&
      fonts.every((f) => /latin/.test(f)) &&
      !/fonts\.g(oogleapis|static)/.test(css) &&
      (css.match(/font-display:\s*swap/g) ?? []).length === 2,
    fonts.join(", "),
  );
  const html = readFileSync(path.join(DIST, "index.html"), "utf8");
  ok("asset URLs are relative (works under a subpath)", !/(src|href)="\/(?!\/)/.test(html));
  ok(
    "the Archivo file is preloaded",
    /rel="preload"[^>]*archivo-latin-wdth-normal[^>]*\.woff2/.test(html),
  );
  ok(
    "theme-color and favicon use the ground and ink colours",
    html.includes('content="#F3F3F0"') &&
      html.includes('content="#0F1110"') &&
      html.includes("%23111312"),
  );
  const cfg = readFileSync(path.join(SITE, "vite.config.ts"), "utf8");
  ok("base is './'", /base:\s*"\.\/"/.test(cfg));
  const { ctx, page } = await open({ w: 1440, h: 900 });
  await settle(page);
  const imgs = await page.evaluate(
    () =>
      [...document.images].filter((i) => !i.getAttribute("width") || !i.getAttribute("height"))
        .length,
  );
  eq("every image has width and height", imgs, 0);
  await ctx.close();
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.pass).length;
console.log(
  `\n${results.length - failed} passed, ${failed} failed. Screenshots: ${path.relative(process.cwd(), SHOTS)}/`,
);
if (failed) console.log(problems.map((p) => ` - ${p}`).join("\n"));
process.exit(failed ? 1 : 0);
