import { describe, expect, it } from "vitest";
import {
  BEDDED,
  horseshoe,
} from "../../apps/client/src/ultimate-fx/electromagnet";
import { krakenArm } from "../../apps/client/src/ultimate-fx/kraken-arm";
import { heals } from "../../apps/client/src/ultimate-fx/landslide";
import {
  wallPiece,
  wallTones,
  type WallPiece,
} from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

type Pt = { x: number; y: number };
const lowest = (outline: Pt[]) => Math.max(...outline.map((p) => p.y));
const RED = 0xe0403f,
  INK = 0x1f1a33;

/** What the magnet draws `sunk` down, each shape with its colour. */
function magnet(sunk: number) {
  const { graphics, outlines, paints } = fakeScene(),
    g = graphics(),
    colours: number[] = [],
    fillPoints = g.fillPoints;
  horseshoe(
    new Proxy(g, {
      get: (_t, key) =>
        key === "fillPoints"
          ? (...a: unknown[]) => {
              colours.push(paints.at(-1)!);
              return fillPoints(...a);
            }
          : g[key],
    }),
    { x: 500, y: 400 },
    sunk,
    RED,
  );
  return (colour: number) => outlines.filter((_, i) => colours[i] === colour);
}

/** Where a solid of an ultimate is cut, the cut has a shape and its ink. */
describe("cut ends", () => {
  it("round a kraken's arm off where it comes through the floor", () => {
    const { graphics, outlines } = fakeScene();
    krakenArm(
      graphics(),
      {
        ...{ x: 500, y: 400, toward: 0, long: 120, wide: 16 },
        ...{ rise: Math.PI / 2, bend: 1, sway: 0, sunk: 0 },
      },
      0x7b5be0,
      1,
      true,
    );
    const ink = outlines[0]!,
      foot = lowest(ink);
    expect(foot).toBeGreaterThan(405);
    // Round: only its middle is that low, not a side of it.
    const low = ink.filter((p) => p.y > foot - 1).map((p) => p.x);
    expect(Math.max(...low) - Math.min(...low)).toBeLessThan(16);
  });

  it("round the magnet off at the floor, inside its ink", () => {
    for (const sunk of [BEDDED, 60, 100]) {
      const shapes = magnet(sunk),
        red = lowest(shapes(RED).flat());
      expect(red, `${sunk} down`).toBeGreaterThan(402);
      expect(lowest(shapes(INK).flat()), `${sunk} down`).toBeGreaterThan(
        red + 1.5,
      );
    }
  });

  it("cut the magnet's legs one by one: nothing lies between them", () => {
    // The gap is 73 wide, less the ink and the far side of a leg.
    for (const { x, y } of magnet(100)(INK).flat())
      expect(Math.abs(x - 500), `at ${x}, ${y}`).toBeGreaterThan(26);
  });

  it("close a wall that stops toward the camera with its end face", () => {
    const wall: WallPiece = {
        near: [
          { x: 100, y: 200 },
          { x: 110, y: 180 },
        ],
        far: [
          { x: 92, y: 196 },
          { x: 102, y: 176 },
        ],
        h: [25, 25],
      },
      drawn = (stops?: [boolean, boolean]) => {
        const { graphics, outlines } = fakeScene();
        wallPiece(graphics(), { ...wall, stops }, wallTones(0x7a4fe0, 0), 1);
        return outlines;
      };
    expect(drawn([true, false])).toContainEqual([
      { x: 100, y: 200 },
      { x: 92, y: 196 },
      { x: 92, y: 171 },
      { x: 100, y: 175 },
    ]);
    // Turned away, or going on: there is no end to see.
    expect(drawn([false, true])).toHaveLength(drawn().length);
  });

  it("keep the landslide's floor buried for as long as its rim stands", () => {
    for (let k = 0; k <= 1; k += 0.02) {
      const { rim, buried } = heals(k);
      if (rim > 0.1) expect(buried, `at ${k}`).toBeGreaterThan(0.95);
    }
    expect(heals(1)).toEqual({ rim: 0, buried: 0 });
  });
});
