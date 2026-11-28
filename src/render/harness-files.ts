import { writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Files the renderer adds to a workspace. They are written only when a page is rendered, so the
 * agent never sees them before its first self-check, and the scorer ignores them.
 */
export const HARNESS_FILES = ["harness.html", "src/__harness.tsx", "vite.harness.config.ts"];
export const HARNESS_OUT_DIR = "dist-harness";

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>harness</title></head>
<body><div id="root"></div><script type="module" src="/src/__harness.tsx"></script></body></html>`;

/** Mounts the one example page inside SDS's providers, as the SDS app does. */
const entry = (page: string) => `import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { AllProviders } from "data";
import { ${page} } from "./examples/${page}";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><AllProviders><${page} /></AllProviders></React.StrictMode>
);
`;

const viteConfig = `import { mergeConfig } from "vite";
import base from "./vite.config";
export default mergeConfig(base, { logLevel: "error", build: { outDir: "${HARNESS_OUT_DIR}", emptyOutDir: true, rollupOptions: { input: "harness.html" } } });
`;

export function writeHarnessFiles(workspace: string, page: string) {
  const [htmlFile, entryFile, configFile] = HARNESS_FILES as [string, string, string];
  writeFileSync(path.join(workspace, htmlFile), html);
  writeFileSync(path.join(workspace, entryFile), entry(page));
  writeFileSync(path.join(workspace, configFile), viteConfig);
}
