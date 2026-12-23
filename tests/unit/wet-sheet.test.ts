import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { COMMAND } from "../../apps/client/src/graphics-list/commands";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { setStillCutter } from "../../apps/client/src/graphics-list/stills";
import { laneAt } from "../../apps/client/src/ultimate-fx/lane";
import {
  wetAt,
  wetHalf,
  wetSheet,
  wetSides,
} from "../../apps/client/src/ultimate-fx/wet-sheet";
import { TransformMatrix, phaserLib, pipeline } from "./phaser-pipeline";

type Shape = { alpha: number[]; x: number[]; y: number[] };
/** Records each triangle filled, with the alphas in force. */
function recorder() {
  const shapes: Shape[] = [];
  let alpha: number[] = [];
  const g: any = {
    // Not the game's own renderer: shapes come as Phaser's own triangles.
    scene: { sys: { game: { renderer: { type: 1 } } } },
    fillStyle: (_c: number, a: number) => ((alpha = [a]), g),
    fillGradientStyle: (...a: number[]) => ((alpha = a.slice(4)), g),
    fillTriangle: (...p: number[]) => {
      shapes.push({
        alpha,
        x: [p[0], p[2], p[4]],
        y: [p[1], p[3], p[5]],
      });
      return g;
    },
  };
  return { g, shapes };
}

/** A layer the game's own renderer reads, and each corner it then draws. */
function drawnLayer() {
  const list: number[] = [],
    g: any = {
      scene: { sys: { game: { renderer: { type: 2 } } } },
      commandBuffer: list,
      fillStyle: (color: number, a: number) => (
        list.push(COMMAND.FILL_STYLE, color, a),
        g
      ),
      fillGradientStyle: (...a: number[]) => (
        list.push(COMMAND.GRADIENT_FILL_STYLE, ...a.slice(4), ...a.slice(0, 4)),
        g
      ),
    };
  const corners = () => {
    const { p, flushed } = pipeline();
    draw(list, p, new TransformMatrix(), 1);
    p.flush();
    return flushed.flatMap(({ vertices }) => {
      const at = new Float32Array(Uint32Array.from(vertices).buffer);
      return Array.from({ length: vertices.length / 7 }, (_, n) => ({
        along: at[n * 7],
        alpha: (vertices[n * 7 + 6] >>> 24) / 255,
      }));
    });
  };
  return { g, corners };
}
const draw = commandDrawer(phaserLib);
beforeAll(() => setStillCutter(phaserLib, draw));
afterAll(() => setStillCutter(phaserLib));

describe("the wet floor behind the wave", () => {
  // Along x from (0, 0): x is how far along, y how far across.
  const lane = laneAt(0, 0, 0, 100),
    age = (along: number) => 1 - along / 600;

  it("is never negative or no number once dry", () => {
    expect(wetAt(1)).toBe(0);
    expect(wetAt(1 + 1e-12)).toBe(0);
    expect(wetAt(0)).toBe(1);
  });

  it("covers the lane from end to end once, in pieces that fade into each other", () => {
    const { g, shapes } = recorder();
    wetSheet({ scene: {}, floorSolid: g } as any, lane, 0x123456, 0, 600, age);
    expect(Math.min(...shapes.flatMap((s) => s.x))).toBeCloseTo(0);
    expect(Math.max(...shapes.flatMap((s) => s.x))).toBeCloseTo(600);
    // Two triangles a piece: the near end of one is as strong as the next's far end.
    for (let i = 2; i < shapes.length; i += 2)
      expect(shapes[i].alpha[0]).toBeCloseTo(shapes[i - 1].alpha[2]);
    // The strength is within 3 of 255 of the curve it stands for, all along:
    // under two of 255 in the colour seen, on the lightest floor.
    for (let i = 0; i < shapes.length; i += 2) {
      const [d0, d1] = [
          Math.min(...shapes[i].x),
          Math.max(...shapes[i + 1].x, ...shapes[i].x),
        ],
        [far, , near] = shapes[i].alpha;
      for (const k of [0.25, 0.5, 0.75])
        expect(
          Math.abs(
            far + (near - far) * k - 0.34 * wetAt(age(d0 + (d1 - d0) * k)),
          ),
        ).toBeLessThan(3 / 255);
    }
  });

  it("is as wet at each corner as the floor is there", () => {
    const { g, corners } = drawnLayer();
    wetSheet({ scene: {}, floorSolid: g } as any, lane, 0x123456, 0, 600, age);
    const drawn = corners();
    // Three pieces of two triangles.
    expect(drawn).toHaveLength(18);
    for (const { along, alpha } of drawn)
      expect(Math.abs(alpha - 0.34 * wetAt(age(along)))).toBeLessThan(1 / 255);
  });

  it("has its ragged sides out to each step's own width, from the sheet's edge", () => {
    const { g, shapes } = recorder(),
      half = wetHalf(lane, age(323), 0);
    wetSides(g, lane, 0x123456, 300, 346, half, age);
    const across = shapes.flatMap((s) => s.y.map(Math.abs));
    expect(Math.max(...across)).toBeCloseTo(half);
    expect(Math.min(...across)).toBeCloseTo(wetHalf(lane, age(300), 1));
    expect(shapes).toHaveLength(4);
  });
});
