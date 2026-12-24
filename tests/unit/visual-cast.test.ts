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
// drew version 1's.
describe("a visual run on another cast", () => {
  it("throws where a page would draw the game's own champion", () => {
    expect(guardedRegistry(registry, "classic")).toContain(
      "VISUAL_CAST=classic, but this page draws the game's",
    );
  });
  it("says so when the registry's lookup is no longer where it hooks in", () => {
    expect(() => guardedRegistry("export {}", "classic")).toThrow(
      /registry\.ts no longer has/,
    );
  });
});
