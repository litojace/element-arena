import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import {
  OWN_COLOURS,
  meshOf,
  setStillCutter,
} from "../../apps/client/src/graphics-list/stills";
import { StillDrawings } from "../../apps/client/src/graphics-list/still-drawings";
import { TransformMatrix, phaserLib, pipeline } from "./phaser-pipeline";

const draw = commandDrawer(phaserLib);
beforeAll(() => setStillCutter(phaserLib, draw));
afterAll(() => setStillCutter(phaserLib));

/** A layer that writes down commands, as Phaser's Graphics does. */
function layer(webgl = true) {
  const list: number[] = [];
  return {
    commandBuffer: list,
    scene: { sys: { game: { renderer: { type: webgl ? 2 : 1 } } } },
    calls: [] as unknown[][],
    save() {
      this.calls.push(["save"]);
    },
    translateCanvas(x: number, y: number) {
      this.calls.push(["translate", x, y]);
    },
    scaleCanvas(x: number, y: number) {
      this.calls.push(["scale", x, y]);
    },
    restore() {
      this.calls.push(["restore"]);
    },
  } as any;
}
/** An L, a box round it with a thick outline, and a thin line. */
const thing =
  (x = 0, y = 0) =>
  (g: any, alpha: number) =>
    void g.commandBuffer.push(
      ...[7, 0x3366cc, 0.8 * alpha, 1, 5, x, y, 4, x + 10, y],
      ...[4, x + 10, y + 4, 4, x + 4, y + 4, 4, x + 4, y + 10, 4, x, y + 10, 8],
      ...[6, 4, 0xffcc00, alpha, 1, 5, x - 5, y - 5, 4, x + 15, y - 5],
      ...[4, x + 15, y + 15, 2, 9, 3, x, y, 3, 3],
    );
const view = new TransformMatrix(2.5, 0, 0, 2.5, -40, 12.5);
/** Every triangle a list draws: its corners on the screen, and its tints. */
function drawn(list: number[], alpha = 1) {
  const { p, flushed } = pipeline();
  draw(list, p, view, alpha);
  p.flush();
  const words = Uint32Array.from(flushed.flatMap((f) => f.vertices)),
    floats = new Float32Array(words.buffer),
    vertices = Array.from({ length: words.length / 7 }, (_, i) => i * 7);
  return {
    at: vertices.flatMap((i) => [floats[i], floats[i + 1]]),
    tints: vertices.map((i) => words[i + 6]),
  };
}

it("draws the triangles the drawing would, wherever it is put", () => {
  const stills = new StillDrawings<string>(4),
    g = layer(),
    live = layer(),
    make = vi.fn(thing());
  // Enough of them to run over the end of the vertex buffer.
  for (let i = 0; i < 9; i++) {
    stills.put(g, "thing", 100 + i * 20, 50, 1, make);
    thing(100 + i * 20, 50)(live, 1);
  }
  expect(make).toHaveBeenCalledTimes(1);
  // One short command each is all that is left in the list.
  expect(g.commandBuffer).toHaveLength(9 * 8);
  const ours = drawn(g.commandBuffer, 0.5),
    theirs = drawn(live.commandBuffer, 0.5);
  expect(ours.at).toHaveLength(theirs.at.length);
  ours.at.forEach((v, i) => expect(v).toBeCloseTo(theirs.at[i], 3));
  ours.tints.forEach((tint, i) => {
    expect(tint & 0xffffff).toBe(theirs.tints[i] & 0xffffff);
    // Rounded down once more on the way: a step of 255 at most.
    expect((theirs.tints[i] >>> 24) - (tint >>> 24)).toBeGreaterThanOrEqual(0);
    expect((theirs.tints[i] >>> 24) - (tint >>> 24)).toBeLessThanOrEqual(1);
  });
});

it("draws another name anew, and lets the oldest go", () => {
  const stills = new StillDrawings<number>(2),
    g = layer(),
    make = vi.fn(thing());
  for (const name of [1, 2, 1, 2, 3, 3, 1]) stills.put(g, name, 0, 0, 1, make);
  // 1, 2 and 3 once each, and 1 again once it had gone.
  expect(make).toHaveBeenCalledTimes(4);
  expect(meshOf(g.commandBuffer.at(-7))!.vertices).toBeGreaterThan(0);
  stills.put(g, 4, 0, 0, 0, make);
  expect(make, "nothing to see").toHaveBeenCalledTimes(4);
});

it("draws it live where Phaser's own renderer reads the list", () => {
  const stills = new StillDrawings<string>(4),
    g = layer(false),
    make = vi.fn();
  stills.put(g, "thing", 7, 8, 0.5, make);
  stills.put(g, "thing", 7, 8, 0.5, make);
  expect(make.mock.calls).toEqual([
    [g, 0.5, OWN_COLOURS],
    [g, 0.5, OWN_COLOURS],
  ]);
  expect(g.calls.slice(0, 4)).toEqual([
    ["save"],
    ["translate", 7, 8],
    ["scale", 1, 1],
    ["restore"],
  ]);
});

it("puts one drawing at any width and height", () => {
  const stills = new StillDrawings<string>(4),
    g = layer(),
    box = (g: any, alpha: number) =>
      void g.commandBuffer.push(7, 0x3366cc, alpha, 3, -1, -1, 2, 2);
  stills.put(g, "box", 100, 50, 1, box, { wider: -20, higher: 10 });
  const { at } = drawn(g.commandBuffer),
    xs = at.filter((_, i) => i % 2 === 0),
    ys = at.filter((_, i) => i % 2 === 1);
  // From 80 to 120 and 40 to 60, seen 2.5 times the size.
  expect([Math.min(...xs), Math.max(...xs)]).toEqual([160, 260]);
  expect([Math.min(...ys), Math.max(...ys)]).toEqual([112.5, 162.5]);
});

it("puts one drawing in any colour, its own alphas kept", () => {
  const stills = new StillDrawings<string>(4),
    g = layer(),
    live = layer(),
    box = (g: any, alpha: number, color: number) =>
      void g.commandBuffer.push(7, color, 0.5 * alpha, 3, 0, 0, 2, 2),
    make = vi.fn(box);
  for (const color of [0x3366cc, 0xffcc00]) {
    stills.put(g, "box", 0, 0, 1, make, { color });
    box(live, 1, color);
  }
  expect(make).toHaveBeenCalledTimes(1);
  expect(drawn(g.commandBuffer)).toEqual(drawn(live.commandBuffer));
});
