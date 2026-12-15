import { afterEach, describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import {
  PreviewCutout,
  sharedBox,
} from "../../apps/client/src/pets/lobby-pet-cutout";

/**
 * The Lobby's pet cut out of what a stage draws behind its fighter
 * (pets/lobby-pet-cutout.ts): how much a frame erases. Five draws of the
 * pet's whole canvas over the stage each frame were a quarter of a Lobby
 * frame (owner, 15 Dec: Mythic skins lagged), so a frame lays one draw of
 * the pet's grown shape, only where it has something behind the fighter.
 * That the pet looks the same is checked in the browser
 * (tests/visual/lobby-pet-cutout.spec.ts, lobby-pet-layer.spec.ts).
 */

const ERASE = 17;
/** A stage 300 by 400 on the page, its canvas two pixels to one. */
function stage() {
  const images: Record<string, unknown>[] = [];
  const textures = new Map<string, unknown>();
  const scene = {
    game: {
      canvas: {
        isConnected: true,
        width: 600,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 300 }),
      },
    },
    cameras: {
      main: {
        zoom: 2,
        getWorldPoint: (x: number, y: number) => ({
          x: x / 2 + 10,
          y: y / 2 + 20,
        }),
      },
    },
    textures: {
      addImage: (key: string, source: unknown) => textures.set(key, source),
      exists: (key: string) => textures.has(key),
      remove: (key: string) => textures.delete(key),
    },
    add: {
      image: (_x: number, _y: number, key: string) => {
        const image: Record<string, unknown> = { key, visible: true };
        const set =
          (name: string) =>
          (...args: unknown[]) => ((image[name] = args), image);
        Object.assign(image, {
          setOrigin: set("origin"),
          setDepth: set("depth"),
          setBlendMode: set("blend"),
          setPosition: set("position"),
          setDisplaySize: set("size"),
          setCrop: set("crop"),
          setVisible: (v: boolean) => ((image.visible = v), image),
          destroy: () => ((image.destroyed = true), image),
        });
        images.push(image);
        return image;
      },
    },
  } as unknown as Phaser.Scene;
  return { scene, images, textures };
}
/** The pet's canvas: 100 pixels square, 50 by 50 on the page at (20, 250),
 *  or wherever `at` says it is now. */
const pet = (size = 100, at = { top: 250 }) =>
  ({
    width: size,
    height: size,
    getBoundingClientRect: () => ({
      left: 20,
      top: at.top,
      width: 50,
      height: 50,
    }),
  }) as unknown as HTMLCanvasElement;
/** A small canvas that notes what is painted on it. */
function canvases(context = true) {
  const drawn: [number, number][] = [];
  let cleared = 0;
  const made: { width: number; height: number }[] = [];
  const make = () => {
    const c = {
      width: 0,
      height: 0,
      getContext: () =>
        context
          ? {
              clearRect: () => cleared++,
              drawImage: (_el: unknown, x: number, y: number) =>
                drawn.push([x, y]),
            }
          : null,
    };
    made.push(c);
    return c as unknown as HTMLCanvasElement;
  };
  return { make, made, drawn, cleared: () => cleared };
}
/** A cut-out of the pet on the stage. In the world the pet's canvas is the
 *  box (30, 270) to (80, 320): two of its pixels to a world unit. */
function cutout(context = true) {
  const s = stage(),
    c = canvases(context);
  const cut = new PreviewCutout(s.scene, 1.95, ERASE, c.make);
  cut.set(pet());
  return { cut, ...s, ...c };
}

afterEach(() => vi.restoreAllMocks());

describe("the Lobby pet's cut-out", () => {
  it("lays one picture that erases: the pet's frame and four copies a little off it, painted on a small canvas of the pet's own size", () => {
    const { cut, images, made, drawn } = cutout();
    cut.sync("anywhere");
    expect(images).toHaveLength(1);
    expect(images[0]).toMatchObject({
      blend: [ERASE],
      depth: [1.95],
      visible: true,
    });
    // 6 game px each way are 3 world units, 6 of the pet's pixels.
    expect(made).toEqual([
      expect.objectContaining({ width: 112, height: 112 }),
    ]);
    expect(drawn).toEqual([
      [6, 6],
      [12, 6],
      [0, 6],
      [6, 12],
      [6, 0],
    ]);
    // Over the pet, its margin round it, the whole of it.
    expect(images[0].position).toEqual([27, 267]);
    expect(images[0].size).toEqual([56, 56]);
    expect(images[0].crop).toEqual([0, 0, 112, 112]);
  });

  it("paints the pet's latest frame each time it is laid, on the same canvas", () => {
    const { cut, images, made, drawn, cleared } = cutout();
    cut.sync("anywhere");
    cut.sync("anywhere");
    expect(made).toHaveLength(1);
    expect(images).toHaveLength(1);
    expect(cleared()).toBe(2);
    expect(drawn).toHaveLength(10);
  });

  it("lays nothing when the frame drew nothing behind the fighter", () => {
    const { cut, images, drawn } = cutout();
    cut.sync(null);
    expect(images).toEqual([]);
    expect(drawn).toEqual([]);
    // And takes away what an earlier frame laid.
    cut.sync("anywhere");
    cut.sync(null);
    expect(images[0].visible).toBe(false);
    expect(drawn).toHaveLength(5);
  });

  it("lays nothing when the pet is clear of what is behind the fighter (its shadow, away from the pet)", () => {
    const { cut, images, drawn } = cutout();
    cut.sync({ x: 200, y: 0, w: 10, h: 10 });
    expect(images).toEqual([]);
    expect(drawn).toEqual([]);
  });

  it("erases only where the frame drew behind the fighter: the draw is cropped to it, on whole pixels outward", () => {
    const { cut, images } = cutout();
    // A shadow that reaches under the pet's right half: world x from 50,
    // y 290 to 300. The grown shape spans (27, 267) to (83, 323).
    cut.sync({ x: 50, y: 290, w: 100, h: 10.2 });
    expect(images[0].visible).toBe(true);
    expect(images[0].position).toEqual([27, 267]);
    expect(images[0].crop).toEqual([46, 46, 66, 21]);
  });

  it("makes its canvas again when the pet's canvas changes size, and lets the old picture go", () => {
    const { cut, images, made, textures } = cutout();
    cut.sync("anywhere");
    cut.set(pet(200));
    expect(images[0].destroyed).toBe(true);
    expect(textures.size).toBe(0);
    cut.sync("anywhere");
    // Four of its pixels to a world unit now: 12 each way.
    expect(made[1]).toMatchObject({ width: 224, height: 224 });
    expect(images).toHaveLength(2);
    expect(textures.size).toBe(1);
    cut.destroy();
    expect(images[1].destroyed).toBe(true);
    expect(textures.size).toBe(0);
  });

  it("reads the pet's place again at the next frame when told the page moved it (the Lobby's fighter stops floating once it shows), never each frame", () => {
    const s = stage(),
      c = canvases();
    const at = { top: 250 };
    const cut = new PreviewCutout(s.scene, 1.95, ERASE, c.make);
    cut.set(pet(100, at));
    cut.sync("anywhere");
    expect(s.images[0].position).toEqual([27, 267]);
    // The page moves the pet 3 px down against the stage: nothing is read...
    at.top = 253;
    cut.sync("anywhere");
    expect(s.images[0].position).toEqual([27, 267]);
    // ...until the stage says so. 3 page px are 6 of the canvas's, 3 units.
    cut.remeasure();
    cut.sync("anywhere");
    expect(s.images[0].position).toEqual([27, 270]);
  });

  it("cuts nothing out without a pet, or before its place on the page is known", () => {
    const { scene, images } = stage();
    const c = canvases();
    const cut = new PreviewCutout(scene, 1.95, ERASE, c.make);
    cut.sync("anywhere");
    cut.set(null);
    cut.sync("anywhere");
    expect(images).toEqual([]);
  });

  it("says once what failed when the small canvas gives no 2D context, and cuts nothing out", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { cut, images } = cutout(false);
    cut.sync("anywhere");
    cut.sync("anywhere");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("112x112");
    expect(images[0].visible).toBe(false);
  });
});

describe("the part two boxes share", () => {
  it("is their overlap, or nothing when they only touch or lie apart", () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    expect(sharedBox(a, { x: 5, y: 6, w: 10, h: 10 })).toEqual({
      x: 5,
      y: 6,
      w: 5,
      h: 4,
    });
    expect(sharedBox(a, { x: 10, y: 0, w: 5, h: 5 })).toBeNull();
    expect(sharedBox(a, { x: 20, y: 20, w: 5, h: 5 })).toBeNull();
  });
});
