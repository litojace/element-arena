import { describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { bareKey, bareTorsos } from "../../scripts/series/engine/bare-torsos";
import { drawingOf } from "../../scripts/series/engine/drawn-on";

/** The colors each belly is painted in, from the side. */
const BELLIES = {
  voltkit: ["#fff9e4"],
  pyranda: ["#fcd3b0"],
  mossloth: ["#fbf3db"],
  cindrake: ["#fed2a2", "#fecf9f"],
  coilemur: ["#fffbf3"],
} as const;

describe("a torso from the side with no belly on it", () => {
  it.each(Object.keys(BELLIES) as (keyof typeof BELLIES)[])("%s", (id) => {
    const own = rigAssets(id, null),
      bare = bareTorsos(own);
    expect(bare.map(({ key }) => key).sort()).toEqual([
      `rig-${id}-left-body-bare`,
      `rig-${id}-right-body-bare`,
    ]);
    for (const asset of bare) {
      const game = own.find(({ key }) => bareKey(key) === asset.key)!,
        drawing = drawingOf(asset);
      for (const color of BELLIES[id]) {
        expect(drawingOf(game)).toContain(color);
        expect(drawing).not.toContain(color);
      }
      // Its coat, the shade under its head and its line are all still there.
      expect(drawing).toContain("-new-body)");
      expect(drawing).toContain("-new-underHead)");
      expect(drawing).toContain('Z" fill="none"/></g>');
    }
  });
});
