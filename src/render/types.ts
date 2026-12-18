import {
  ShapeError,
  asArray,
  asNumber,
  asObject,
  asString,
  asStringArray,
  isObject,
  readJson,
} from "../json.js";

/** One run of visible text: its words, page-pixel box and computed typography. */
export interface TextBox {
  t: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** font-size, font-weight and color, as computed */
  fs: string;
  fw: string;
  c: string;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  texts: TextBox[];
  /** SDS component classes on the page, in document order, duplicates kept */
  classes: string[];
  images: Box[];
  docHeight: number;
}

export interface AxeViolation {
  id: string;
  impact: string | null | undefined;
  nodes: number;
  targets: { target: string; html: string; summary: string }[];
}

export interface AxeSummary {
  violations: AxeViolation[];
  seriousOrCritical: number;
  total: number;
}

/** <out-prefix>.render.json. Keys are written in this order. */
export interface RenderResult {
  name: string;
  repo: string;
  build: { ok: boolean; error: string | null };
  axe: AxeSummary | null;
  screenshot: string | null;
  pageErrors?: string[];
  rootHtmlLength?: number;
  layout?: Layout;
}

function asTextBox(value: unknown, at: string): TextBox {
  const o = asObject(value, at);
  return {
    t: asString(o.t, `${at}.t`),
    x: asNumber(o.x, `${at}.x`),
    y: asNumber(o.y, `${at}.y`),
    w: asNumber(o.w, `${at}.w`),
    h: asNumber(o.h, `${at}.h`),
    fs: asString(o.fs, `${at}.fs`),
    fw: asString(o.fw, `${at}.fw`),
    c: asString(o.c, `${at}.c`),
  };
}

function asBox(value: unknown, at: string): Box {
  const o = asObject(value, at);
  const n = (k: string) => asNumber(o[k], `${at}.${k}`);
  return { x: n("x"), y: n("y"), w: n("w"), h: n("h") };
}

export function asLayout(value: unknown, at = "layout"): Layout {
  const o = asObject(value, at);
  return {
    texts: asArray(o.texts, `${at}.texts`, asTextBox),
    classes: asStringArray(o.classes, `${at}.classes`),
    images: asArray(o.images, `${at}.images`, asBox),
    docHeight: asNumber(o.docHeight, `${at}.docHeight`),
  };
}

function asAxe(value: unknown, at: string): AxeSummary {
  const o = asObject(value, at);
  return {
    violations: asArray(o.violations, `${at}.violations`, (v, vat) => {
      const ov = asObject(v, vat);
      return { ...(ov as unknown as AxeViolation), id: asString(ov.id, `${vat}.id`) };
    }),
    seriousOrCritical: asNumber(o.seriousOrCritical, `${at}.seriousOrCritical`),
    total: asNumber(o.total, `${at}.total`),
  };
}

/** Reads a render file, checking the parts the scorer and the site rely on. */
export function readRender(file: string): RenderResult {
  const o = asObject(readJson(file), file);
  const build = asObject(o.build, `${file}: build`);
  if (typeof build.ok !== "boolean")
    throw new ShapeError(`${file}: build.ok must be true or false`);
  return {
    ...(o as unknown as RenderResult),
    axe: isObject(o.axe) ? asAxe(o.axe, `${file}: axe`) : null,
    ...(o.pageErrors === undefined
      ? {}
      : { pageErrors: asStringArray(o.pageErrors, "pageErrors") }),
    ...(o.layout === undefined ? {} : { layout: asLayout(o.layout, `${file}: layout`) }),
  };
}

/** <out-prefix>.layouts.json: one page built once and measured at several viewport widths. */
export interface WidthLayouts {
  build: boolean;
  /** keyed by width in px; a width is missing if its measurement failed */
  layouts: Record<string, Layout>;
}

export function readWidthLayouts(file: string): WidthLayouts {
  const o = asObject(readJson(file), file);
  if (typeof o.build !== "boolean") throw new ShapeError(`${file}: build must be true or false`);
  const layouts = asObject(o.layouts, `${file}: layouts`);
  return {
    build: o.build,
    layouts: Object.fromEntries(
      Object.entries(layouts).map(([width, layout]) => [
        width,
        asLayout(layout, `${file}: layouts.${width}`),
      ]),
    ),
  };
}
