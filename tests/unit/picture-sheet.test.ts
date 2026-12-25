import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { addPictures } from "../../apps/client/src/skill-fx/champion-pictures";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { PictureSheet } from "../../apps/client/src/graphics-list/picture-sheet";
import { stormPictures } from "../../apps/client/src/ultimate-fx/storm-pictures";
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

it("is painted once, and has a texture of its own in every battle", () => {
  const { sheet, low } = sheetOf("next"),
    next = game();
  sheet.put(layer(game()), "low", 0, 0);
  const painted = low.mock.calls.length;
  sheet.addTo(next);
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

it("comes into a battle with its champion, before any cast", () => {
  const textures = game(),
    phone = { width: 852, height: 393 };
  addPictures(textures, ["voltkit", "pangrove"], phone, 2);
  expect(textures.addImage).not.toHaveBeenCalled();
  addPictures(textures, ["voltkit", "mossloth"], phone, 2);
  addPictures(textures, ["mossloth"], phone, 2);
  expect([...textures.list.keys()]).toEqual(["fx-garden"]);
  expect(textures.addImage).toHaveBeenCalledTimes(1);
});

it("is painted for the screen on its side, however the phone is held", () => {
  const sharpness = (width: number, height: number, scale: number) => {
    const textures = game(),
      g = layer(textures);
    addPictures(textures, ["glacelle"], { width, height }, scale);
    return (zoom: number) => {
      g.scene.cameras = { main: { zoom } };
      return stormPictures.fits(g);
    };
  };
  // Its own camera at an ultimate's push: 852 / 1600 x 1.2 x 1.08 x 2.
  for (const fits of [sharpness(852, 393, 2), sharpness(393, 852, 2)])
    expect([fits(1.38), fits(1.6)]).toEqual([true, false]);
  expect(sharpness(852, 393, 1.25)(1.38), "Low is not as sharp").toBe(false);
});

it("follows the screen's pixels where a picture asks to", () => {
  const draw = box(-10, -4, 20, 8),
    sheet = new PictureSheet(
      "screen",
      new Map([["it", { draw, density: "screen" }]]),
    ),
    pixels = (textures: any) => {
      const g = layer(textures);
      sheet.put(g, "it", 0, 0);
      const { corners } = drawn(g.commandBuffer),
        us = corners.map((c) => c.u),
        xs = corners.map((c) => c.x),
        across = (of: number[]) => Math.max(...of) - Math.min(...of);
      return (
        (across(us) * textures.get("screen").source[0].glTexture.of.width) /
        across(xs)
      );
    },
    [phone, large] = [game(), game()];
  sheet.addTo(phone, 1.5);
  expect(pixels(phone)).toBeCloseTo(1.5, 3);
  sheet.addTo(large, 2.75);
  expect(pixels(large)).toBeCloseTo(2.75, 3);
  const at = (textures: any, zoom: number) => {
    const g = layer(textures);
    g.scene.cameras = { main: { zoom } };
    return sheet.fits(g);
  };
  expect([at(phone, 1.5), at(phone, 1.6), at(large, 2.7)]).toEqual([
    true,
    false,
    true,
  ]);
  const times = draw.mock.calls.length;
  sheet.addTo(phone, 1);
  expect(phone.list.size, "never again for a smaller one").toBe(1);
  sheet.addTo(phone, 2.75);
  expect(at(phone, 2.7), "added again, sharper").toBe(true);
  expect([...phone.list.keys()]).toEqual(["screen", "screen@2.75"]);
  sheet.addTo(game(), 2.75);
  expect(draw, "painted again for the same screen").toHaveBeenCalledTimes(
    times,
  );
});

it("draws it live where Phaser's own renderer reads the list", () => {
  const { sheet, low } = sheetOf("live"),
    g = layer(game(), false);
  g.fillStyle = () => g;
  g.fillPoints = () => g;
  sheet.put(g, "low", 7, 8, { wider: 2 });
  expect(low.mock.calls).toEqual([[g, expect.any(Function)]]);
  expect(g.translateCanvas).toHaveBeenCalledWith(7, 8);
  expect(g.scaleCanvas).toHaveBeenCalledWith(2, 1);
  expect(g.commandBuffer).toEqual([]);
});

it("says so where a picture that takes paint out can't be painted", () => {
  const sheet = new PictureSheet(
      "holes",
      new Map([
        ["hole", { draw: (g: any, erase) => erase(() => box(0, 0, 4, 4)(g)) }],
      ]),
    ),
    g = layer(game(), false);
  expect(sheet.fits(g)).toBe(false);
  expect(() => sheet.put(g, "hole", 0, 0)).toThrow(
    'PictureSheet holes: "hole" takes paint out, which only a canvas can: ask fits() first',
  );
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
