import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { drawnPoints } from "../../apps/client/src/graphics-list/drawn-points";
import { Fx } from "../../apps/client/src/fx-engine";
import {
  COMMAND,
  FOLLOWED_BY,
} from "../../apps/client/src/graphics-list/commands";
import { arcSegments } from "../../apps/client/src/graphics-list/arc-segments";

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

  it("knows every command Phaser writes", () => {
    const phaser = createRequire(import.meta.url)(
      "phaser/src/gameobjects/graphics/Commands.js",
    );
    expect(COMMAND).toEqual(phaser);
    const all = Object.values(COMMAND).flatMap((c) => [
      c,
      ...Array<number>(FOLLOWED_BY[c]).fill(1),
    ]);
    expect(() => drawnPoints(layer(...all))).not.toThrow();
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
    expect(fx.stats.points).toBeGreaterThanOrEqual(8);
    expect(reads).toBeGreaterThan(0);
  });
});
