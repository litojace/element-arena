import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { Fx } from "../../apps/client/src/fx-engine";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import {
  PictureSheet,
  addPaintedSheets,
} from "../../apps/client/src/graphics-list/picture-sheet";
import { snugOutline } from "../../apps/client/src/graphics-list/snug-outline";
import {
  meshOf,
  setStillCutter,
} from "../../apps/client/src/graphics-list/stills";
import { installRecordingDocument } from "./canvas-recorder";
import { TransformMatrix, phaserLib, pipeline } from "./phaser-pipeline";

const draw = commandDrawer(phaserLib);
let undo: () => void;
beforeAll(() => {
  setStillCutter(phaserLib, draw);
  undo = installRecordingDocument([]);
});
afterAll(() => {
  setStillCutter(phaserLib);
  undo();
});

/** A game's textures: each gets a texture of its own on the graphics card. */
function game() {
  const list = new Map<string, any>();
  return {
    list,
    addImage: vi.fn((key: string, image: any) =>
      list.set(key, { source: [{ glTexture: { of: image } }] }),
    ),
    get: (key: string) => list.get(key),
  } as any;
}
/** A layer of that game's, which writes down commands. */
const layer = (textures: any, webgl = true) =>
  ({
    commandBuffer: [] as number[],
    scene: {
      textures,
      sys: { game: { renderer: { type: webgl ? 2 : 1 } } },
    },
    save: vi.fn(),
    restore: vi.fn(),
    translateCanvas: vi.fn(),
    scaleCanvas: vi.fn(),
  }) as any;
const box = (x: number, y: number, w: number, h: number) =>
  vi.fn(
    (g: any) =>
      void g.fillStyle(0xffffff, 1).fillPoints([
        { x, y },
        { x: x + w, y },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ]),
  );
const sheetOf = (key: string) => {
  const [low, high] = [box(-10, -4, 20, 8), box(-5, -30, 10, 30)];
  return {
    low,
    high,
    sheet: new PictureSheet(
      key,
      new Map([
        ["low", { draw: low }],
        ["high", { draw: high }],
      ]),
    ),
  };
};
/** The corners of a put picture on the screen, and where each is on its sheet. */
function drawn(list: number[]) {
  const { p, flushed } = pipeline(),
    textures: unknown[] = [],
    set = p.setTexture2D.bind(p);
  p.setTexture2D = (texture) => (textures.push(texture), set(texture));
  draw(list, p, new TransformMatrix(), 1);
  p.flush();
  const words = Uint32Array.from(flushed.flatMap((f) => f.vertices)),
    floats = new Float32Array(words.buffer);
  return {
    textures,
    corners: Array.from({ length: words.length / 7 }, (_, i) => ({
      x: floats[i * 7],
      y: floats[i * 7 + 1],
      u: floats[i * 7 + 2],
      v: floats[i * 7 + 3],
      effect: floats[i * 7 + 5],
      tint: words[i * 7 + 6],
    })),
  };
}

it("paints its pictures once, and puts each as one flat shape", () => {
  const { sheet, low, high } = sheetOf("once"),
    textures = game(),
    g = layer(textures);
  sheet.put(g, "low", 100, 50);
  const times = low.mock.calls.length;
  for (let i = 0; i < 5; i++) sheet.put(g, "high", 100, 50);
  expect(low).toHaveBeenCalledTimes(times);
  expect(high).toHaveBeenCalledTimes(times);
  expect(textures.addImage).toHaveBeenCalledTimes(1);
  expect(g.commandBuffer).toHaveLength(6 * 8);
  // Eight corners make six triangles.
  expect(meshOf(g.commandBuffer[1])!.vertices).toBe(18);
});

it("lays a picture where it was drawn, its own way up", () => {
  const { sheet } = sheetOf("place"),
    textures = game(),
    g = layer(textures);
  sheet.put(g, "high", 100, 50, { wider: 2, higher: 3 });
  const { corners, textures: used } = drawn(g.commandBuffer),
    canvas = textures.get("place").source[0].glTexture.of,
    xs = corners.map((c) => c.x),
    ys = corners.map((c) => c.y);
  expect(used[0]).toBe(textures.get("place").source[0].glTexture);
  // Its box, and half a world unit round it to be smooth in.
  expect(Math.min(...xs)).toBeCloseTo(100 - 5.5 * 2, 3);
  expect(Math.max(...xs)).toBeCloseTo(100 + 5.5 * 2, 3);
  expect(Math.min(...ys)).toBeCloseTo(50 - 30.5 * 3, 3);
  expect(Math.max(...ys)).toBeCloseTo(50 + 0.5 * 3, 3);
  // Two pixels a unit, right and down on the sheet as on the screen.
  const [a] = corners;
  for (const c of corners) {
    expect((c.u - a.u) * canvas.width).toBeCloseTo(c.x - a.x, 2);
    expect((c.v - a.v) * canvas.height).toBeCloseTo(((c.y - a.y) / 3) * 2, 2);
    // The texture in its own colours.
    expect([c.effect, c.tint]).toEqual([0, 0xffffffff]);
  }
});

it("keeps the pictures apart on their sheet", () => {
  const { sheet } = sheetOf("apart"),
    textures = game(),
    where = (name: "low" | "high") => {
      const g = layer(textures);
      sheet.put(g, name, 0, 0);
      const { corners } = drawn(g.commandBuffer),
        canvas = textures.get("apart").source[0].glTexture.of,
        us = corners.map((c) => c.u * canvas.width),
        vs = corners.map((c) => c.v * canvas.height);
      expect(Math.min(...us, ...vs)).toBeGreaterThan(0);
      expect(Math.max(...us)).toBeLessThan(canvas.width);
      expect(Math.max(...vs)).toBeLessThan(canvas.height);
      return [Math.min(...us), Math.max(...us)];
    },
    [high, low] = [where("high"), where("low")];
  expect(low[0] - high[1]).toBeGreaterThanOrEqual(1);
});

it("is ready in the next battle, whose moves aren't rehearsed again", () => {
  const { sheet, low } = sheetOf("next"),
    next = game();
  addPaintedSheets(next);
  expect(next.list.has("next"), "never asked for").toBe(false);
  sheet.put(layer(game()), "low", 0, 0);
  const painted = low.mock.calls.length;
  addPaintedSheets(next);
  expect(next.list.has("next")).toBe(true);
  next.addImage.mockClear();
  const g = layer(next);
  sheet.put(g, "low", 0, 0);
  expect(next.addImage, "made in the fight").not.toHaveBeenCalled();
  expect(low, "painted again").toHaveBeenCalledTimes(painted);
  expect(drawn(g.commandBuffer).textures[0]).toBe(
    next.get("next").source[0].glTexture,
  );
});

it("comes with a new battle's own effect textures", () => {
  const { sheet } = sheetOf("fx"),
    next = { ...game(), exists: () => false },
    object = (): any =>
      new Proxy({}, { get: (_, key) => (key === "depth" ? 0 : object) });
  sheet.put(layer(game()), "low", 0, 0);
  new Fx({
    add: { graphics: object, image: object },
    textures: next,
    events: { on() {}, off() {}, once() {} },
    cameras: { main: { shake() {} } },
  } as any);
  expect(next.list.has("fx")).toBe(true);
});

it("draws it live where Phaser's own renderer reads the list", () => {
  const { sheet, low } = sheetOf("live"),
    g = layer(game(), false);
  g.fillStyle = () => g;
  g.fillPoints = () => g;
  sheet.put(g, "low", 7, 8, { wider: 2 });
  expect(low.mock.calls).toEqual([[g]]);
  expect(g.translateCanvas).toHaveBeenCalledWith(7, 8);
  expect(g.scaleCanvas).toHaveBeenCalledWith(2, 1);
  expect(g.commandBuffer).toEqual([]);
});

it("says which picture it hasn't got", () => {
  const { sheet } = sheetOf("lost");
  expect(() => sheet.put(layer(game()), "none" as "low", 0, 0)).toThrow(
    'PictureSheet lost: it has no picture "none"',
  );
});

it("goes close round what is drawn, and never through it", () => {
  const points = [
      { x: -20, y: 3 },
      { x: 4, y: -11 },
      { x: 17, y: 9 },
    ],
    around = snugOutline(
      (g) =>
        void g
          .fillPoints(points)
          .fillEllipse(2, 1, 12, 20)
          .fillTriangle(0, 0, 5, 12, -6, 2),
      8,
      0.5,
    ),
    area =
      around.reduce((sum, p, i) => {
        const q = around[(i + 1) % around.length];
        return sum + p.x * q.y - q.x * p.y;
      }, 0) / 2,
    /** How far inside the nearest side a point is. */
    inside = (p: { x: number; y: number }) =>
      Math.min(
        ...around.map((a, i) => {
          const b = around[(i + 1) % around.length],
            [dx, dy] = [b.x - a.x, b.y - a.y];
          return (
            (dx * (p.y - a.y) - dy * (p.x - a.x)) / (Math.hypot(dx, dy) || 1)
          );
        }),
      );
  for (const p of [...points, { x: 5, y: 12 }])
    expect(inside(p)).toBeGreaterThan(0.499);
  // Its box is 38 by 24.
  expect(area).toBeLessThan(0.9 * 38 * 24);
  expect(() => snugOutline(() => {}, 8, 0)).toThrow("nothing was drawn");
});
