import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serveDirectory, type StaticServer } from "../src/render/static-server.js";

describe("static server", () => {
  let server: StaticServer;
  beforeAll(async () => {
    const parent = mkdtempSync(path.join(tmpdir(), "ds-fidelity-"));
    const root = path.join(parent, "dist");
    mkdirSync(path.join(root, "assets"), { recursive: true });
    writeFileSync(path.join(root, "harness.html"), "<!doctype html>");
    writeFileSync(path.join(root, "assets", "app.js"), "export {}");
    writeFileSync(path.join(parent, "secret.txt"), "outside");
    server = await serveDirectory(root, "harness.html");
  });
  afterAll(() => server.close());

  it("serves the index at / and files with their content type", async () => {
    const index = await fetch(server.origin);
    expect(index.headers.get("content-type")).toBe("text/html");
    expect(await index.text()).toBe("<!doctype html>");
    const js = await fetch(`${server.origin}assets/app.js`);
    expect(js.headers.get("content-type")).toBe("text/javascript");
  });

  it("does not serve directories or anything outside its root", async () => {
    expect((await fetch(`${server.origin}assets`)).status).toBe(404);
    expect((await fetch(`${server.origin}..%2Fsecret.txt`)).status).toBe(404);
  });
});
