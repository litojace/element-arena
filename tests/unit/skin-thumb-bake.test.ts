import { describe, expect, it } from "vitest";
import { bakePpu, thumbFrame } from "../../apps/client/src/skin-thumbnails";
import { fighterFrame } from "../../apps/client/src/animation/fighter-frame";

// How big a skin's bitmap is drawn for the size it shows at
// (skin-thumbnails.ts bakePpu): at most 1.5× its shown size, never smaller.
// Rounded up to a size step, Roster → Skins at 844 × 390 drew 265 px for 164
// at 2× (1.62×) and showed softer than its SVG on CI (21 Dec 2026).
describe("a skin thumbnail's bitmap size", () => {
  const [, , fw, fh] = thumbFrame(fighterFrame(["down"]));
  const side = Math.max(fw, fh);
  const px = (ppu: number) => Math.round(fw * ppu);

  it("is at most 1.5× its shown size (or one step past it) and never smaller", () => {
    for (let shown = 60; shown <= 420; shown++) {
      const ppu = bakePpu(shown / fw, side);
      // The smallest whole step that covers what it shows.
      const own = Math.ceil((shown / fw) * 4 - 1e-6) / 4;
      expect(px(ppu), `${shown} px shown`).toBeGreaterThanOrEqual(shown);
      expect(px(ppu), `${shown} px shown`).toBeLessThanOrEqual(
        Math.max(px(own), shown * 1.5 + 1e-9),
      );
    }
  });

  it("draws Roster → Skins at 844 × 390 at 1.5× or less", () => {
    // 164 device px shown at 2×, 245 at 3× (the cards beside a wide stage). The
    // 2.0 cast fills a frame 204 wide, so 1.75 a unit is the last quarter step
    // within 1.5× of 245 (357 is 1.46×).
    expect(px(bakePpu(164 / fw, side))).toBe(204);
    expect(px(bakePpu(245 / fw, side))).toBe(357);
  });

  it("stays in whole size steps, within the largest bitmap", () => {
    for (const shown of [90, 164, 182, 245, 273, 400]) {
      const ppu = bakePpu(shown / fw, side);
      expect((ppu * 4) % 1).toBe(0);
      expect(ppu * side).toBeLessThanOrEqual(648);
    }
  });
});
