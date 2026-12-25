import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guardedRegistry, type GuardedRegistry } from "../visual/cast-guard";

const read = (file: GuardedRegistry) =>
  readFileSync(
    new URL(`../../apps/client/src/${file}`, import.meta.url),
    "utf8",
  );

// 23 Dec 2026: 142 visual tests had passed "on the 2.0 champions" while they
// drew version 1's.
describe.each<GuardedRegistry>([
  "champion-redesign/registry.ts",
  "boss-redesign/registry.ts",
])("a visual run on another cast: %s", (file) => {
  it("throws where a page would draw the game's own", () => {
    expect(guardedRegistry(file, read(file), "classic")).toContain(
      "VISUAL_CAST=classic, but this page draws the game's",
    );
  });
  it("says so when the lookup is no longer where it hooks in", () => {
    expect(() => guardedRegistry(file, "export {}", "classic")).toThrow(
      /registry\.ts no longer has/,
    );
  });
});
