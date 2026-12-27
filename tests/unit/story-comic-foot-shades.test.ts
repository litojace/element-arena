// The small shade under each foot of a villager on four legs
// (story/comic/cast/foot-shades.ts). 25 Dec: a turtle's feet stood on bare
// ground inside its wide soft shadow, and it looked a little up in the air.
import { describe, expect, it } from "vitest";
import { IDENTITY, type Mat } from "../../apps/client/src/pets/pet-rig";
import type { PetPart } from "../../apps/client/src/pets/pet-paint";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import {
  footShade,
  fourLegs,
} from "../../apps/client/src/story/comic/cast/foot-shades";

const GROUND = 92;
const LEG = { x: 30, y: 64, w: 16, h: 27 };
/** `LEG` moved by (x, y) from where it stands at rest. */
const moved = (x: number, y: number): Mat => [1, 0, 0, 1, x - 50, y - GROUND];
const at = (x: number, y: number, aloft = 0) =>
  footShade(LEG, moved(x, y), GROUND, aloft);
const part = (layer: PetPart["layer"]) => ({ layer }) as PetPart;

describe("the shade under a villager's foot", () => {
  it("lies dark right under the sole of a foot at rest", () => {
    const shade = at(0, 0);
    expect(shade.x).toBeCloseTo(LEG.x + LEG.w / 2 - 50);
    expect(shade.y).toBeCloseTo(LEG.y + LEG.h - GROUND);
    expect(shade.dark).toBeGreaterThanOrEqual(0.35);
    expect(shade.dark).toBeLessThanOrEqual(0.45);
    expect(shade.wide).toBeGreaterThan(LEG.w);
  });
  it("stays on the ground and fades as the foot leaves it", () => {
    const [low, half, high] = [at(0, 0), at(3, -2), at(3, -8)];
    expect(half.y).toBe(low.y);
    expect(half.x - low.x).toBeCloseTo(3);
    expect(half.dark).toBeLessThan(low.dark);
    expect(half.dark).toBeGreaterThan(0);
    expect(high.dark).toBe(0);
  });
  it("is gone under a figure on its way through the air", () => {
    expect(at(0, 0, 0.5).dark).toBeLessThan(at(0, 0).dark);
    expect(at(0, 0, 10).dark).toBe(0);
    expect(at(0, 0, Infinity).dark).toBe(0);
  });
  it("is only for who goes on four legs", () => {
    const two = ["footL", "footR", "body"].map((l) =>
      part(l as PetPart["layer"]),
    );
    expect(fourLegs(two)).toEqual([]);
    expect(fourLegs([...two, part("legBL"), part("legBR")])).toHaveLength(4);
    expect(footShade(LEG, IDENTITY, GROUND, 0).dark).toBe(0.42);
  });
});

describe("who has a floor under its feet", () => {
  const you = { champion: "voltkit", skin: null } as const;
  const cast = COMICS.flatMap((comic) =>
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        panel.actors.map((actor) => ({ comic, page, panel, actor })),
      ),
    ),
  );
  it("is nobody whose panel gives it no shadow", () => {
    const wrong = cast
      .filter(({ actor }) => orderFor(actor, you).onFloor)
      .filter(
        ({ actor, panel }) =>
          actor.noShadow || BACKDROPS[panel.backdrop].ground === "none",
      )
      .map(({ comic, page, actor }) => `${comic.id} ${page.id}: ${actor.who}`);
    expect(wrong).toEqual([]);
  });
});
