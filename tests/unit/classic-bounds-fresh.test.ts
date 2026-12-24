import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  lookFingerprint,
  rigLooks,
} from "../../apps/client/src/animation/rig-drawings";
import { showCast } from "../visual/harness/casts";

const noted: Record<string, string> = JSON.parse(
  readFileSync(
    new URL(
      "../../scripts/rig-bounds/rig-bounds.classic.inputs.json",
      import.meta.url,
    ),
    "utf8",
  ),
).looks;

// Version 1's crops, for a champion that is brought back, as
// rig-bounds-fresh.test.ts keeps the game's: a drawing changed since it was
// measured could be cut.
it("version 1's crops were measured from the drawings as they are now", () => {
  showCast("classic");
  const looks = rigLooks();
  const stale = looks
    .filter((l) => noted[l.key] !== lookFingerprint(l))
    .map((l) => l.key);
  expect(
    stale,
    "Measure again: VISUAL_CAST=classic npx playwright test --config scripts/rig-bounds/playwright.config.ts (CHAMPIONS=<ids> for some)",
  ).toEqual([]);
  expect(Object.keys(noted)).toHaveLength(looks.length);
}, 120_000);
