/** What the harness needs to know about Figma's Simple Design System (SDS). */

/** The file each run has to write, relative to the workspace. */
export const componentFile = (page: string) => `src/examples/${page}.tsx`;

/**
 * Class-name roots of SDS components. The renderer records every class on the page that starts
 * with one of these, which is how the scorer compares variants.
 */
export const COMPONENT_CLASS_ROOTS =
  /^(tag|tag-button|button|button-group|section|flex|flex-item|grid|panel|hero|image|text|text-price|text-list|navigation|navigation-button|card|notification|avatar|avatar-group|icon|dialog|table|accordion)-/;

/** Import specifiers that resolve into SDS (path aliases in its tsconfig and vite config). */
export const SDS_MODULES = new Set([
  "compositions",
  "layout",
  "primitives",
  "icons",
  "hooks",
  "data",
  "images",
  "utils",
]);

/** A relative import into SDS's own ui/ folder also counts as SDS. */
export const isSdsModule = (specifier: string) =>
  SDS_MODULES.has(specifier) || /(^|\/)ui\//.test(specifier);

/** Component libraries a run must not bring in next to SDS (SDS itself is built on react-aria). */
export const FORBIDDEN_IMPORTS = [
  /^react-aria/,
  /^@react-aria\//,
  /^@react-stately\//,
  /^@mui\//,
  /^@chakra-ui\//,
  /^antd/,
  /^@radix-ui\//,
  /^styled-components/,
  /^@emotion\//,
];

/** Raw elements that SDS has a component for. */
export const ELEMENTS_WITH_SDS_COMPONENT = new Set([
  "button",
  "input",
  "select",
  "textarea",
  "img",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "label",
  "a",
  "code",
]);

/** SDS design-token references in CSS, counted but not required. */
export const TOKEN_REFERENCE = /var\(--sds-[a-z0-9-]+\)/g;

/** Files that belong to the design system itself; editing them fails hygiene. */
export const LIBRARY_FILE = /^src\/(ui|data)\/|theme\.css|index\.css/;

/** Layout classes: compared and reported, but not scored (equivalent layouts use different props). */
export const LAYOUT_CLASS = /^(flex|flex-item|section|grid|panel|hero)-/;

/** Look-defining variants of SDS components: variant, scheme, size and aspect ratio. */
export const LOOK_CLASS =
  /^(tag|tag-button|button|section|image|text-price|card|notification|navigation-button|avatar|icon)-(variant|scheme|size|aspect-ratio)-/;
