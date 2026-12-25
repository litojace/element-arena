import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { installGraphicsRenderer } from "../../apps/client/src/graphics-render";
import { numbersOf } from "../../apps/client/src/graphics-list/command-list";
import { canvasCalls, layerOf, PhaserGraphics } from "./phaser-graphics";
import { phaserLib } from "./phaser-pipeline";

/**
 * The first battle installs our Graphics methods on Phaser's prototype, which
 * every game on the page shares. The Lobby's, the Fighters' and the
 * wardrobe's stages draw with Phaser's Canvas renderer, which doesn't know
 * our commands: it read an ellipse's x and y as commands of its own, and after
 * a match a pink block covered the Lobby's fighter (Twin Spark's victory).
 */
const lib = {
  ...phaserLib,
  GameObjects: { ...phaserLib.GameObjects, Graphics: PhaserGraphics },
};
const CANVAS = 1,
  WEBGL = 2;
const proto = PhaserGraphics.prototype as Record<string, unknown>;
const install = (on: boolean) => installGraphicsRenderer(lib, on);

const points = [
  { x: 1, y: 2 },
  { x: 30, y: 4 },
  { x: 9, y: 25 },
  { x: 2, y: 14 },
];
/**
 * Calls of each method that writes into a layer's list. The numbers are also
 * Phaser's command codes, so a list read out of step paints something.
 */
const CALLS: Record<string, unknown[][]> = {
  clear: [[]],
  arc: [
    [3, 9, 30, 0.5, 2.5],
    [3, 9, 30, 0.5, 2.5, true, 0.02],
  ],
  slice: [
    [3, 9, 30, 0.5, 2.5],
    [3, 9, 30, 0.5, 2.5, true, 0.02],
  ],
  fillEllipse: [
    [3, 9, 8, 6],
    [120, 80, 60, 24, 12],
  ],
  strokeEllipse: [
    [3, 9, 8, 6],
    [120, 80, 60, 24, 12],
  ],
  fillPoints: [[points], [points, true], [points, false, true, 3]],
  strokePoints: [[points], [points, true], [points, false, true, 3]],
};

/** The methods the install replaces, read off the prototype itself. */
let replaced: string[] = [];
beforeAll(() => {
  const phasers = { ...proto };
  install(true);
  replaced = Object.keys(proto).filter((k) => proto[k] !== phasers[k]);
  install(false);
});
afterEach(() => void install(false));

/** The list one call leaves behind in a game that draws with `type`. */
function drawn(type: 1 | 2, method: string, args: unknown[]) {
  const g = layerOf(type);
  g.fillStyle(0xff6fae, 0.5);
  g.lineStyle(2, 0xffffff, 1);
  expect(g[method](...args), `${method} returns its layer`).toBe(g);
  return g;
}

describe("a stage drawn by Phaser's Canvas renderer after a battle", () => {
  it("is checked for every method the install replaces", () => {
    expect(replaced.filter((k) => k !== "renderWebGL").sort()).toEqual(
      Object.keys(CALLS).sort(),
    );
  });

  for (const [method, calls] of Object.entries(CALLS))
    it(`paints ${method} as before the battle`, () => {
      for (const args of calls) {
        install(false);
        const before = drawn(CANVAS, method, args);
        install(true);
        const after = drawn(CANVAS, method, args);
        expect(canvasCalls(after)).toEqual(canvasCalls(before));
        expect(after.commandBuffer).toEqual(before.commandBuffer);
      }
    });

  it("leaves a battle's own layers our lighter commands", () => {
    install(true);
    const ours = drawn(WEBGL, "fillEllipse", [3, 9, 8, 6]).commandBuffer.length;
    install(false);
    const phasers = drawn(WEBGL, "fillEllipse", [3, 9, 8, 6]).commandBuffer
      .length;
    expect(ours).toBeLessThan(phasers / 5);
  });

  it("keeps the room of a battle layer's list from its first clear on", () => {
    install(true);
    const g = layerOf(WEBGL),
      frame = () => {
        g.clear();
        g.fillStyle(0xff6fae, 0.5);
        for (let i = 0; i < 200; i++) g.fillTriangle(i, 0, 9, i, 4, 4);
        g.strokePoints(points, true);
        return numbersOf(g.commandBuffer) as Float64Array;
      },
      first = Array.from(frame()),
      { buffer } = frame();
    expect(frame().buffer).toBe(buffer);
    expect(Array.from(frame())).toEqual(first);
    // What an array holds after the same calls.
    const once = layerOf(WEBGL);
    once.fillStyle(0xff6fae, 0.5);
    for (let i = 0; i < 200; i++) once.fillTriangle(i, 0, 9, i, 4, 4);
    once.strokePoints(points, true);
    expect(first).toEqual(once.commandBuffer);
  });

  it("lets a destroyed layer be drawn on, as Phaser does", () => {
    install(true);
    for (const [method, calls] of Object.entries(CALLS)) {
      const g = layerOf(WEBGL);
      g.scene = undefined;
      expect(() => g[method](...calls[0]), method).not.toThrow();
    }
  });
});
