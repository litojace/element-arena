import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { Follow } from "../../apps/client/src/fx-kits";
import { drawWindup, playCast } from "../../apps/client/src/skill-effects";
import { deep, fakeScene } from "./ultimate-scene";

const HERE = { x: 500, y: 400 };
const FLOOR = HERE.y + WORLD_ART.fighterFeet;
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];

/** Where each burst of `id`'s ultimate starts as `run` plays. */
function burstsOf(run: (scene: any) => void) {
  const { scene } = fakeScene(),
    burst = vi.spyOn(fxFor(scene), "burst");
  run(scene);
  return burst.mock.calls.map(([{ x, y }]) => ({ x, y }));
}
const cast = (id: CharacterId, at?: Follow) => (scene: any) =>
  playCast(scene, ultimate(id), HERE.x, HERE.y, 0, 0x88aaff, false, at);

describe("the first piece of an ultimate leaves the part it is meant to", () => {
  // Both flew out of the chest, over the face (25 Dec).
  it("wombolder: rocks and dust come up from the floor it stands on", () => {
    // What the wave throws off its sides as it runs comes after these two.
    const [rocks, dust] = burstsOf(cast("wombolder"));
    expect(rocks!.y).toBeCloseTo(FLOOR, 5);
    expect(dust!.y).toBeCloseTo(FLOOR, 5);
  });

  it("terradon: rocks leave the slabs round it, dust the floor under it", () => {
    const thrown = burstsOf(cast("terradon")),
      dust = thrown.pop()!;
    expect(dust).toEqual({ x: HERE.x, y: FLOOR });
    // From one ring lying on its floor, never out of its middle (26 Dec).
    expect(thrown.length).toBeGreaterThan(5);
    for (const { x, y } of thrown) {
      const out = Math.hypot(x - HERE.x, (y - FLOOR) / 0.5);
      expect(out).toBeGreaterThan(46);
      expect(out).toBeLessThan(57);
    }
  });

  it("wombolder: the clods it scrapes up leave its foot", () => {
    const { x, y } = HERE;
    const bursts = burstsOf((scene) =>
      drawWindup(
        deep({ scene }),
        ultimate("wombolder"),
        x,
        y,
        0,
        x + 200,
        y,
        0x88aaff,
        0.5,
        0,
      ),
    );
    expect(bursts.length).toBeGreaterThan(0);
    for (const burst of bursts) expect(burst.y).toBeCloseTo(FLOOR, 5);
  });

  it("mossloth: its seeds leave its mouth, wherever it is drawn", () => {
    const mouth = { x: 471, y: 377 },
      asked: string[] = [];
    const at: Follow = Object.assign(() => HERE, {
      part: (part: string) => {
        asked.push(part);
        return mouth;
      },
    });
    const [pollen] = burstsOf(cast("mossloth", at));
    expect(new Set(asked)).toEqual(new Set(["head"]));
    expect(pollen!.x).toBe(mouth.x);
    expect(Math.abs(pollen!.y - mouth.y)).toBeLessThan(15);
  });
});
