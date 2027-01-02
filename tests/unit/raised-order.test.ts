import { afterEach, describe, expect, it, vi } from "vitest";
import { coverWithFront } from "./cover-at";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { inBackOf } from "../../apps/client/src/fx-bits/around";
import { fxFor, STAND_STEP } from "../../apps/client/src/fx-engine";
import { drawZone } from "../../apps/client/src/skill-effects";
import { setLightsOn } from "../../apps/client/src/skill-light/asked";
import { fakeScene } from "./ultimate-scene";

afterEach(() => setLightsOn(undefined));

/*
 * Just past a stone block's front edge all that stands is raised to that edge,
 * so its rows lie a hair apart. What a drawing lays a hair under its own row
 * must stay between it and the row behind, as on the open floor.
 */

/** The front edges of the sand court's blocks, a dark court's, and odd ones. */
const EDGES = [480, 505, 180, 800, 371, 376, 383];
const storm = CHARACTERS.pyranda.skills[ULT_SLOT]!;
/** A burr half of the way down to its mark at (500, y). */
const falling = (id: number, y: number): any => ({
  ...{ id, owner: `caster ${id}`, x: 500, y, radius: storm.explosion ?? 105 },
  ...{ born: 0, until: storm.duration, nextTick: 0 },
  ...{ ability: storm, color: CHARACTERS.pyranda.color },
});

describe("two Chestnut Storms past a block's front edge", () => {
  it.each(EDGES)(
    "keep each burr's fire over the burr behind it (%i)",
    (edge) => {
      // The burr's own smoke: its light lies on the floor, under every row.
      setLightsOn(false);
      const { scene, graphics } = fakeScene({ held: true }),
        fx = fxFor(scene),
        picture = vi.spyOn(fx, "picture"),
        soft = vi.spyOn(fx, "soft");
      fx.setOccluders([coverWithFront(edge)], fighterDepth);
      /** Where a burr lies, and its fire and smoke. */
      const drawn = (id: number, y: number) => {
        picture.mockClear();
        soft.mockClear();
        const fall = storm.tickDelay ?? 0.6;
        drawZone(
          graphics(),
          falling(id, y),
          fall / 2 / storm.duration,
          0,
          false,
        );
        return {
          burr: fx.standDepth(inBackOf(y)),
          fire: picture.mock.calls.map(([p]) => p.depth),
          smoke: soft.mock.calls.map((call) => call[6]!),
        };
      };
      // The middle of the first row past the edge, and the one before it.
      const row = Math.ceil(edge / STAND_STEP) * STAND_STEP + 1,
        far = drawn(1, row),
        near = drawn(2, row + STAND_STEP);
      expect(far.fire.length).toBeGreaterThan(0);
      expect(far.smoke.length).toBeGreaterThan(0);
      expect(near.burr).toBeGreaterThan(far.burr);
      for (const [name, from, behind] of [
        ["far", far, fighterDepth(edge) + 1e-6],
        ["near", near, far.burr],
      ] as const) {
        expect(Math.max(...from.fire), `${name} fire`).toBeLessThan(from.burr);
        expect(Math.max(...from.smoke), `${name} smoke`).toBeLessThan(
          Math.min(...from.fire),
        );
        expect(Math.min(...from.smoke), `${name} smoke`).toBeGreaterThan(
          behind,
        );
      }
    },
  );
});
