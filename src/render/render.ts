import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, firefox, webkit, type Page } from "playwright";
import { COMPONENT_CLASS_ROOTS } from "../sds.js";
import type { Browser, DesignImages } from "../study/config.js";
import { auditAccessibility } from "./axe.js";
import { HARNESS_OUT_DIR, writeHarnessFiles } from "./harness-files.js";
import { probeLayout } from "./layout-probe.js";
import { serveDirectory } from "./static-server.js";
import type { Layout, RenderResult, WidthLayouts } from "./types.js";

const VIEWPORT = { width: 1280, height: 800 };
const BUILD_TIMEOUT_MS = 180_000;
/** lets the mocked data providers resolve before anything is measured */
const SETTLE_MS = 2500;
const MAX_PAGE_HEIGHT = 8000;

/** Relative to where the CLI runs, so render files carry no home folder. */
const display = (file: string) => `./${path.relative(process.cwd(), file)}`;

function buildHarness(workspace: string): { ok: boolean; error: string | null } {
  try {
    execFileSync("npx", ["vite", "build", "--config", "vite.harness.config.ts"], {
      cwd: workspace,
      stdio: "pipe",
      timeout: BUILD_TIMEOUT_MS,
    });
    return { ok: true, error: null };
  } catch (error) {
    const e = error as { stderr?: Buffer | null; message?: string };
    return { ok: false, error: String(e.stderr ?? e.message).slice(0, 2000) };
  }
}

const BROWSERS = { chromium, firefox, webkit };

interface PageOptions {
  width?: number;
  browser?: Browser;
  /** origins let through besides the local server, e.g. a web-font host */
  allow?: string[];
}

/** Opens the built page with every request outside the local server blocked (fonts, picsum images). */
async function withBuiltPage<T>(
  workspace: string,
  use: (page: Page, pageErrors: string[], browserVersion: string) => Promise<T>,
  { width = VIEWPORT.width, browser: name = "chromium", allow = [] }: PageOptions = {},
): Promise<T> {
  const server = await serveDirectory(path.join(workspace, HARNESS_OUT_DIR), "harness.html");
  const browser = await BROWSERS[name].launch();
  try {
    const context = await browser.newContext({
      viewport: { width, height: VIEWPORT.height },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const origins = [server.origin, ...allow];
    await page.route("**/*", (route) =>
      origins.some((o) => route.request().url().startsWith(o)) ? route.continue() : route.abort(),
    );
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e.message).slice(0, 300)));
    await page.goto(`${server.origin}harness.html`, { waitUntil: "networkidle" });
    await page.waitForTimeout(SETTLE_MS);
    return await use(page, pageErrors, `${name} ${browser.version()}`);
  } finally {
    await browser.close();
    server.close();
  }
}

/** Records the page's layout through a viewport as tall as the page, so hit-testing sees all of it. */
async function measureLayout(browserPage: Page, width: number): Promise<Layout> {
  const docHeight = await browserPage.evaluate(() => document.documentElement.scrollHeight);
  const height = Math.min(Math.max(docHeight, VIEWPORT.height), MAX_PAGE_HEIGHT);
  await browserPage.setViewportSize({ width, height });
  await browserPage.waitForTimeout(300);
  return browserPage.evaluate(probeLayout, COMPONENT_CLASS_ROOTS.source);
}

/**
 * Builds one example page of a workspace with Vite, screenshots it at 1280px and records its
 * layout and axe results. Writes <outPrefix>.png and <outPrefix>.render.json.
 */
export async function renderPage(workspace: string, page: string, outPrefix: string) {
  const repo = path.resolve(workspace);
  mkdirSync(path.dirname(path.resolve(outPrefix)), { recursive: true });
  writeHarnessFiles(repo, page);
  const result: RenderResult = {
    name: page,
    repo: display(repo),
    build: buildHarness(repo),
    axe: null,
    screenshot: null,
  };
  if (result.build.ok) {
    await withBuiltPage(repo, async (browserPage, pageErrors) => {
      result.pageErrors = pageErrors;
      result.rootHtmlLength = (await browserPage.locator("#root").innerHTML()).length;
      await browserPage.screenshot({ path: `${outPrefix}.png`, fullPage: true });
      result.screenshot = display(path.resolve(`${outPrefix}.png`));
      result.layout = await measureLayout(browserPage, VIEWPORT.width);
      result.axe = await auditAccessibility(browserPage);
    });
  }
  writeFileSync(`${outPrefix}.render.json`, JSON.stringify(result, null, 2));
  const summary = {
    name: page,
    build: result.build.ok,
    axe: result.axe?.total,
    errors: result.pageErrors?.length,
  };
  console.log(JSON.stringify(summary));
  return result;
}

/**
 * The self-check tool the agent can call: the same build and screenshot, nothing measured, no
 * score. Its messages are what the agent reads, so they are kept exactly as in the study.
 */
export async function previewPage(workspace: string, page: string, outPrefix: string) {
  const repo = path.resolve(workspace);
  mkdirSync(path.dirname(path.resolve(outPrefix)), { recursive: true });
  writeHarnessFiles(repo, page);
  const build = buildHarness(repo);
  if (!build.ok) {
    console.log(`Build failed:\n${build.error}`);
    return false;
  }
  const errors = await withBuiltPage(repo, async (browserPage, pageErrors) => {
    await browserPage.screenshot({ path: `${outPrefix}.png`, fullPage: true });
    return [...pageErrors];
  });
  const runtime = errors.length ? `\nRuntime errors:\n${errors.join("\n")}` : "";
  console.log(`Rendered ${page} to ${outPrefix}.png${runtime}`);
  return true;
}

/**
 * Builds one example page and records its layout at each width, each in a fresh browser, exactly
 * as renderPage does at 1280px. For scoring at widths the agent never saw. Writes
 * <outPrefix>.layouts.json.
 */
export async function measureWidths(
  workspace: string,
  page: string,
  outPrefix: string,
  widths: number[],
): Promise<WidthLayouts> {
  const repo = path.resolve(workspace);
  mkdirSync(path.dirname(path.resolve(outPrefix)), { recursive: true });
  writeHarnessFiles(repo, page);
  const result: WidthLayouts = { build: buildHarness(repo).ok, layouts: {} };
  if (result.build) {
    for (const width of widths) {
      try {
        result.layouts[width] = await withBuiltPage(
          repo,
          (browserPage) => measureLayout(browserPage, width),
          { width },
        );
      } catch (error) {
        console.error(`${page} at ${width}px: ${String(error).slice(0, 300)}`);
      }
    }
  }
  writeFileSync(`${outPrefix}.layouts.json`, JSON.stringify(result));
  console.log(JSON.stringify({ name: page, build: result.build, widths }));
  return result;
}

export interface DesignRender {
  /** browser name and version */
  browser: string;
  /** families with at least one web-font face loaded */
  fonts: string[];
  layout: Layout;
}

const FONT_ORIGINS = ["https://fonts.googleapis.com/", "https://fonts.gstatic.com/"];

/**
 * Renders a human-written page as a design image apart from the scorer's renders: the same build
 * and 1280px viewport, but the study's browser and web fonts, which the scorer's renders block.
 * Writes the full-page screenshot to outFile and returns the layout, so the image can be compared
 * with the reference render.
 */
export async function renderDesignImage(
  workspace: string,
  page: string,
  outFile: string,
  design: DesignImages,
): Promise<DesignRender> {
  const repo = path.resolve(workspace);
  mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  writeHarnessFiles(repo, page);
  const build = buildHarness(repo);
  if (!build.ok) throw new Error(`${page} did not build:\n${build.error}`);
  const options = { browser: design.browser, allow: design.fonts ? FONT_ORIGINS : [] };
  return withBuiltPage(
    repo,
    async (browserPage, _errors, browser) => {
      let fonts: string[] = [];
      if (design.fonts) {
        await browserPage.addStyleTag({ url: design.fonts });
        fonts = await browserPage.evaluate(async () => {
          await document.fonts.ready;
          const loaded = [...document.fonts].filter((f) => f.status === "loaded");
          return [...new Set(loaded.map((f) => f.family.replace(/^["']|["']$/g, "")))].sort();
        });
        if (!fonts.length) throw new Error(`${page}: no web font loaded from ${design.fonts}`);
        await browserPage.waitForTimeout(500);
      }
      await browserPage.screenshot({ path: outFile, fullPage: true });
      const layout = await measureLayout(browserPage, VIEWPORT.width);
      return { browser, fonts, layout };
    },
    options,
  );
}
