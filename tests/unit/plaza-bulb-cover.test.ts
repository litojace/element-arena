import { describe, expect, it } from "vitest";
import {
  bodyCover,
  bulbShown,
  petCover,
} from "../../apps/client/src/plaza/plaza-bulb-cover";
import type { FigureLook } from "../../apps/client/src/plaza/plaza-figure";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import {
  keepOutline,
  outlineOf,
  outsideBy,
} from "../../apps/client/src/plaza/plaza-outline";
import {
  SPRITE_H,
  SPRITE_W,
  spriteRect,
} from "../../apps/client/src/plaza/plaza-sprite";
import {
  STAGE_BULBS,
  WALK_BULBS,
} from "../../apps/client/src/plaza/plaza-scene-layout";

/** A fighter 60 units wide and 120 tall from the feet up, with a tail out to
 *  their right, as their sprite is painted (a pixel a unit). */
const sprite = {} as CanvasImageSource;
{
  const data = new Uint8ClampedArray(SPRITE_W * SPRITE_H * 4),
    k = SPRITE_W / spriteRect(PLAZA_SPRITE_PX).w,
    feet = {
      x: -spriteRect(PLAZA_SPRITE_PX).x * k,
      y: -spriteRect(PLAZA_SPRITE_PX).y * k,
    };
  for (let y = 0; y < SPRITE_H; y++)
    for (let x = 0; x < SPRITE_W; x++) {
      const out = x - feet.x,
        up = feet.y - y;
      if (
        (Math.abs(out) < 30 && up > 0 && up < 120) ||
        (out > 0 && out < 80 && up > 15 && up < 55)
      )
        data[(y * SPRITE_W + x) * 4 + 3] = 255;
    }
  keepOutline(
    sprite,
    outlineOf({ data, width: SPRITE_W, height: SPRITE_H }, 1),
  );
}
/** A body standing at (x, y), `z` up in the air. */
const at = (x: number, y: number, z = 0, look: Partial<FigureLook> = {}) =>
  bodyCover(y, {
    x,
    feet: y - z,
    seen: 1,
    face: -1,
    sprite,
    ...look,
  } as FigureLook);
const lit = ([x, y]: readonly [number, number]) => ({ x, y });

describe("who stands in front of a bulb of the stage or the runway", () => {
  // The lead, 26 Dec: at night the bulbs shone through fighters in front of
  // them (Shadopus's arms, Mossloth's paw).
  it.each([
    ["the stage's front", STAGE_BULBS[2]],
    ["the runway's side", WALK_BULBS[4]],
  ])("hides it from in front, on %s, not from behind", (_where, bulb) => {
    const [x, y] = bulb;
    expect(bulbShown(lit(bulb), [at(x, y + 12)])).toBe(0);
    expect(bulbShown(lit(bulb), [at(x, y - 1)])).toBe(1);
    expect(bulbShown(lit(bulb), [at(x + 60, y + 12)])).toBe(1);
    expect(bulbShown(lit(bulb), [at(x + 60, y + 12), at(x, y + 12)])).toBe(0);
  });

  it("keeps their depth in the air: a jump behind it is still behind", () => {
    const [x, y] = WALK_BULBS[4];
    expect(bulbShown(lit([x, y]), [at(x, y - 8, -20)])).toBe(1);
    // Up over it, their feet are above it.
    expect(bulbShown(lit([x, y]), [at(x, y + 8, 40)])).toBe(1);
  });

  it("fades it as they walk past, never blinks", () => {
    const [x, y] = STAGE_BULBS[2];
    let was = 1;
    const seen: number[] = [];
    // (A walk is about 3 px a frame.)
    for (let dx = -40; dx <= 0; dx += 0.5) {
      const now = bulbShown(lit([x, y]), [at(x + dx, y + 14)]);
      expect(now).toBeLessThanOrEqual(was);
      expect(was - now).toBeLessThan(0.3);
      seen.push((was = now));
    }
    expect(seen[0]).toBe(1);
    expect(was).toBe(0);
    expect(seen.filter((k) => k > 0 && k < 1).length).toBeGreaterThan(4);
  });

  it("follows their pose, and their drawing mirrored", () => {
    const [x, y] = STAGE_BULBS[2],
      shown = (dx: number, face: number, move = 0) =>
        bulbShown(lit([x, y]), [
          at(x - dx, y + 14, 0, {
            face,
            rig: {
              pose: { x: move, y: 0, sx: 1, sy: 1 },
            } as unknown as FigureLook["rig"],
          }),
        ]);
    // The tail is on the art's right.
    expect(shown(24, -1)).toBe(0);
    expect(shown(24, 1)).toBe(1);
    expect(shown(-24, 1)).toBe(0);
    expect(shown(-24, 1, -40)).toBe(1);
  });

  it("shines through somebody as far as they can be seen through", () => {
    const [x, y] = STAGE_BULBS[2];
    expect(
      bulbShown(lit([x, y]), [at(x, y + 12, 0, { seen: 0.25 })]),
    ).toBeCloseTo(0.75);
  });

  it("counts a pet in front of it too", () => {
    const [x, y] = WALK_BULBS[4];
    expect(bulbShown(lit([x, y]), [petCover({ x, y: y + 8 })])).toBe(0);
    expect(bulbShown(lit([x, y]), [petCover({ x: x + 40, y: y + 8 })])).toBe(1);
  });
});

describe("a painted fighter's outline", () => {
  it("tells how far a point is outside it, whatever its pixels a unit", () => {
    for (const k of [1, 2]) {
      // Solid from 30 to 60 across, all the way down.
      const size = 120 * k,
        data = new Uint8ClampedArray(size * size * 4);
      for (let i = 0; i < size * size; i++)
        if (i % size >= 30 * k && i % size < 60 * k) data[i * 4 + 3] = 255;
      const o = outlineOf({ data, width: size, height: size }, k);
      expect(outsideBy(o, 45, 60)).toBe(0);
      // (Within one square of the grid, 3 units.)
      expect(Math.abs(outsideBy(o, 20, 60) - 10)).toBeLessThan(3);
      expect(Math.abs(outsideBy(o, 90, 60) - 30)).toBeLessThan(3);
    }
  });
});
