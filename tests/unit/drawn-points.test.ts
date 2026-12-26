import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { drawnPoints } from "../../apps/client/src/graphics-list/drawn-points";
import {
  cutStill,
  setStillCutter,
} from "../../apps/client/src/graphics-list/stills";
import { phaserLib } from "./phaser-pipeline";
import { Fx } from "../../apps/client/src/fx-engine";
import { arcSegments } from "../../apps/client/src/graphics-list/arc-segments";
import {
  COMMAND,
  numbersAfter,
} from "../../apps/client/src/graphics-list/commands";

const layer = (...commands: number[]) => ({ commandBuffer: commands }) as never;
const { MOVE_TO, LINE_TO, FILL_RECT, FILL_TRIANGLE } = COMMAND;
const { ARC, BEGIN_PATH, CLOSE_PATH, FILL_PATH, STROKE_PATH } = COMMAND;
const { FILL_STYLE, LINE_STYLE } = COMMAND;
const TRIANGLE = [
  ...[BEGIN_PATH, MOVE_TO, 0, 0, LINE_TO, 9, 0, LINE_TO, 0, 9],
  CLOSE_PATH,
];

describe("points of the shapes drawn", () => {
  it("counts a path once for its fill and once for its line", () => {
    expect(drawnPoints(layer())).toBe(0);
    expect(drawnPoints(layer(...TRIANGLE))).toBe(0);
    const filled = [FILL_STYLE, 0xffffff, 1, ...TRIANGLE, FILL_PATH];
    expect(drawnPoints(layer(...filled))).toBe(3);
    const lined = [...filled, LINE_STYLE, 2, 0, 1, STROKE_PATH];
    expect(drawnPoints(layer(...lined))).toBe(6);
    expect(drawnPoints(layer(...lined, ...filled))).toBe(9);
  });

  it("counts rectangles, triangles, and an arc by its size on screen", () => {
    expect(drawnPoints(layer(FILL_RECT, 0, 0, 4, 4))).toBe(4);
    expect(drawnPoints(layer(FILL_TRIANGLE, 0, 0, 4, 0, 0, 4))).toBe(3);
    const arc = (r: number) =>
      drawnPoints(layer(BEGIN_PATH, ARC, 0, 0, r, 0, 6.28, 0, 0, FILL_PATH));
    expect(arc(3)).toBe(arcSegments(3) + 1);
    expect(arc(200)).toBeGreaterThan(arc(3));
  });

  it("counts our own ellipses, bands and paths by their points", () => {
    const { FILL_ELLIPSE, STROKE_ELLIPSE, FILL_BAND } = COMMAND,
      { FILL_POINTS, STROKE_POINTS } = COMMAND,
      rect = [FILL_RECT, 0, 0, 4, 4],
      path = [3, 1, ...Array<number>(6).fill(STROKE_PATH)];
    for (const through of [FILL_POINTS, STROKE_POINTS])
      expect(drawnPoints(layer(through, ...path, ...rect))).toBe(7);
    for (const ellipse of [FILL_ELLIPSE, STROKE_ELLIPSE])
      expect(drawnPoints(layer(ellipse, 0, 0, 9, 4, 24, ...rect))).toBe(28);
    // Three stations of two points. Their numbers read like commands, and
    // what comes after them is found again.
    const stations = Array<number>(12).fill(FILL_PATH);
    expect(drawnPoints(layer(FILL_BAND, 3, ...stations, ...rect))).toBe(10);
  });

  it("counts a still drawing by the triangles it writes, gone ones for none", () => {
    setStillCutter(phaserLib, commandDrawer(phaserLib));
    try {
      const rect = cutStill([FILL_STYLE, 0xffffff, 1, FILL_RECT, 0, 0, 4, 4]),
        still = (id: number) => [COMMAND.STILL, id, 30, 40, 1, 1, 0.5];
      expect(drawnPoints(layer(...still(rect.id)))).toBe(2);
      expect(drawnPoints(layer(...still(-1)))).toBe(0);
    } finally {
      setStillCutter(phaserLib);
    }
  });

  it("knows every command Phaser writes, and ours", () => {
    const phaser = createRequire(import.meta.url)(
      "phaser/src/gameobjects/graphics/Commands.js",
    );
    expect(COMMAND).toMatchObject(phaser);
    for (const [name, c] of Object.entries(COMMAND)) {
      const follows = numbersAfter([c, 1], 0);
      expect(follows, name).toBeDefined();
      const list = [c, ...Array<number>(follows!).fill(1)];
      expect(() => drawnPoints(layer(...list)), name).not.toThrow();
    }
  });

  it("says which command it doesn't know", () => {
    expect(() => drawnPoints(layer(BEGIN_PATH, 99))).toThrow(
      "unknown graphics command 99 at 1 of 2",
    );
  });

  it("is in a frame's stats, counted only when they are read", () => {
    let reads = 0;
    const handlers = new Map<string, (t: number, d: number) => void>();
    const graphics = () => {
      const own: number[] = [],
        g: any = new Proxy(
          { fillRect: () => own.push(FILL_RECT, 0, 0, 4, 4) },
          {
            get: (known: any, key) =>
              key === "commandBuffer"
                ? (reads++, own)
                : (known[key] ?? (() => g)),
          },
        );
      return g;
    };
    const image = (): any => new Proxy({}, { get: () => () => image() });
    const fx = new Fx({
      add: { graphics, image },
      textures: { exists: () => true },
      events: {
        on: (name: string, run: any, on: any) =>
          handlers.set(name, run.bind(on)),
        ...{ off() {}, once() {} },
      },
      cameras: { main: { zoom: 1, shake() {} } },
      scale: { width: 800, height: 400 },
    } as never);
    handlers.get("preupdate")!(16, 16);
    fx.solid.fillRect(0, 0, 4, 4);
    fx.ground.fillRect(0, 0, 4, 4);
    handlers.get("postupdate")!(16, 16);
    expect(fx.stats.glows).toBe(0);
    expect(reads).toBe(0);
    expect(fx.countPoints()).toBeGreaterThanOrEqual(8);
    expect(reads).toBeGreaterThan(0);
  });
});
