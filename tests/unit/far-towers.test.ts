import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TOWERS,
  TOWERS_BOX,
  halfAt,
  windowsOf,
} from "../../apps/client/src/results/stage/towers/plan";
// @ts-expect-error a plain script module
import { NOTE, inputsHash } from "../../scripts/spire-towers-paint/inputs.mjs";

describe("the Spire's far towers", () => {
  it("ships the picture its painter makes today", () => {
    // Red? Run: npx playwright test --config scripts/spire-towers-paint/playwright.config.ts
    expect(JSON.parse(readFileSync(NOTE, "utf8")).hash).toBe(inputsHash());
  });
  it("keeps every window inside its tower's wall", () => {
    for (const t of TOWERS)
      for (const w of windowsOf(t))
        for (const y of [w.y, w.y - w.h])
          expect(
            Math.abs(w.x - t.x) + w.w / 2,
            `tower at ${t.x}, window at ${w.y}`,
          ).toBeLessThan(halfAt(t, y));
  });
  it("paints the farthest first, and all of them inside the picture", () => {
    const { x, w, y } = TOWERS_BOX;
    for (const t of TOWERS) {
      expect(t.x - t.footHalf * 1.2).toBeGreaterThan(x);
      expect(t.x + t.footHalf * 1.2).toBeLessThan(x + w);
      // The flag on its pole.
      expect(t.top - t.topHalf * 2.4).toBeGreaterThan(y);
    }
    const near = TOWERS.filter((t) => t.far < 0.5).map((t) => t.far);
    expect(near).toEqual([...near].sort((a, b) => b - a));
  });
});
