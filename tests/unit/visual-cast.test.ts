import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guardedRegistry } from "../visual/cast-guard";

const registry = readFileSync(
  new URL(
    "../../apps/client/src/champion-redesign/registry.ts",
    import.meta.url,
  ),
  "utf8",
);

// 23 Dec 2026: 142 visual tests had passed "on the 2.0 champions" while they
// drew today's.
describe("a visual run on another cast", () => {
  it("throws where a page would draw today's champion", () => {
    expect(guardedRegistry(registry, "polished")).toContain(
      "VISUAL_CAST=polished, but this page draws today's",
    );
  });
  it("says so when the registry's lookup is no longer where it hooks in", () => {
    expect(() => guardedRegistry("export {}", "polished")).toThrow(
      /registry\.ts no longer has/,
    );
  });
});
