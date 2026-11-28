import { afterEach, describe, expect, it, vi } from "vitest";
import { main } from "../src/main.js";

describe("cli", () => {
  afterEach(() => vi.restoreAllMocks());

  it("prints usage with no arguments", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await main([])).toBe(0);
    expect(log.mock.calls[0]?.[0]).toMatch(/^Usage: ds-fidelity <command>/);
  });

  it("rejects an unknown command with exit code 2", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await main(["nope"])).toBe(2);
    expect(error.mock.calls[0]?.[0]).toMatch(/^Unknown command: nope/);
  });
});
