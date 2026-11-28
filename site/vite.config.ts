import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import path from "node:path";

// Inlines the generated data (public/data/*.json) so the page renders without a fetch waterfall.
// The files stay the single source of truth: `npm run data` regenerates them, the next build picks them up.
function dataPlugin(): Plugin {
  const id = "virtual:data";
  const dir = path.resolve(import.meta.dirname, "public/data");
  const read = (f: string) => readFileSync(path.join(dir, f), "utf8");
  return {
    name: "ds-fidelity-data",
    resolveId: (source) => (source === id ? "\0" + id : null),
    load(resolved) {
      if (resolved !== "\0" + id) return null;
      for (const f of ["facts.json", "runs.json", "images.json"])
        this.addWatchFile(path.join(dir, f));
      return `export const facts = ${read("facts.json")};
export const runs = ${read("runs.json")}.runs;
export const images = ${read("images.json")};`;
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [dataPlugin()],
  // the date printed in the byline and footer is the day of the build that gets published
  define: {
    __PUBLISHED__: JSON.stringify(
      new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    ),
  },
  build: { outDir: "dist", target: "es2022", assetsInlineLimit: 0 },
  server: { port: 5183 },
  preview: { port: 4183 },
});
