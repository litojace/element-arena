import { describe, expect, it } from "vitest";
import { SIGNATURE_VICTORIES } from "../../apps/client/src/skins/signature";
import { pileHeight } from "../../apps/client/src/skins/signature/rockslide";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { recorder } from "./fx-recorder";

/**
 * The raid keepers' victories: each a signature scene of its own
 * (docs/signature-effects.md). In a match the winner's name and health bar
 * stand 100 to 150 units over the feet, 75 to each side: finales that
 * settled there were hidden on a phone (26 Nov 2026).
 */
type Graphics = Parameters<(typeof SIGNATURE_VICTORIES)[string]["draw"]>[0];
const RAID = Object.entries(RAID_COSMETICS)
  .filter(([, v]) => v.slot === "victory")
  .map(([id]) => id);

/** Every point drawn at `t`, measured from the floor under the feet. */
function drawnAt(id: string, t: number) {
  const r = recorder();
  SIGNATURE_VICTORIES[id].draw(r.g as unknown as Graphics, 0, 0, 1, t);
  return r.points().map(([x, y]) => ({ x, up: WORLD_ART.fighterFeet - y }));
}

describe("raid victories", () => {
  it("are seven, and each is a scene of its own", () => {
    expect(RAID).toHaveLength(7);
    for (const id of RAID) expect(SIGNATURE_VICTORIES[id], id).toBeTruthy();
  });

  it.each(RAID)(
    "%s leaves the name and health bar clear at every moment",
    (id) => {
      for (let t = 0.02; t < 3; t += 0.04) {
        const over = drawnAt(id, t).filter(
          ({ x, up }) => Math.abs(x) < 60 && up > 112 && up < 150,
        );
        expect(over.slice(0, 3), `${id} at ${t.toFixed(2)} s`).toEqual([]);
      }
    },
  );

  it("Rockslide Flex's pile is as high as the rig lifts the winner", () => {
    // The top slab's upper edge, near the middle, where the feet stand.
    for (const t of [0.2, 0.35, 1, 2, 2.7]) {
      const top = Math.max(
        ...drawnAt("rockslide-flex", t)
          .filter(({ x }) => Math.abs(x) < 12)
          .map(({ up }) => up),
      );
      expect(Math.abs(top - pileHeight(t)), `at ${t} s`).toBeLessThan(6);
    }
    expect(pileHeight(0)).toBe(0);
    expect(pileHeight(3)).toBe(0);
  });
});
