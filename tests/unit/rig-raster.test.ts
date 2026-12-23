import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { artWidths } from "../../apps/client/src/animation/assets";
import { keepRigPartsAsPixels } from "../../apps/client/src/animation/rig-raster";

// A stage drawn by Phaser's canvas renderer (shop-preview.ts) must not draw
// its rig parts from SVG images: a 2D canvas renders an SVG image's vectors
// again on every drawImage, sixty times a second (the Mythicals' lag in the
// Lobby, 15 Dec 2026). Each part is painted once and drawn from its pixels.

class FakeImage {
  constructor(readonly name: string) {}
}
class FakeCanvas {
  width = 0;
  height = 0;
  drawn: { image: unknown; w: number; h: number }[] = [];
  getContext() {
    return {
      drawImage: (
        image: unknown,
        _x: number,
        _y: number,
        w: number,
        h: number,
      ) => this.drawn.push({ image, w, h }),
    };
  }
}
class FakeBitmap {
  closed = false;
  constructor(readonly from: FakeCanvas) {}
  close() {
    this.closed = true;
  }
}
type Listener = (...args: any[]) => void;
class Emitter {
  private listeners = new Map<string, Listener[]>();
  on(type: string, fn: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  once(type: string, fn: Listener) {
    this.on(type, fn);
  }
  off(type: string, fn: Listener) {
    this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((l) => l !== fn),
    );
  }
  emit(type: string, ...args: unknown[]) {
    for (const fn of this.listeners.get(type) ?? []) fn(...args);
  }
  count(type: string) {
    return (this.listeners.get(type) ?? []).length;
  }
}

const KEY = "rig-voltkit-down-head~test-raster";
let canvases: FakeCanvas[];
let bitmaps: FakeBitmap[];
let page: Emitter;
let hidden: boolean;
/** Bitmaps are made later, as createImageBitmap makes them. */
let bitmapsMade: (() => void)[];
const flush = async () => {
  for (const make of bitmapsMade.splice(0)) make();
  await new Promise((r) => setTimeout(r, 0));
};

const stage = () => {
  const textures = new Emitter();
  const events = new Emitter();
  keepRigPartsAsPixels({ textures, events } as never);
  return { textures, events };
};
const texture = (image: unknown, width = 120, height = 90) => ({
  source: [{ image, width, height }],
});

beforeEach(() => {
  canvases = [];
  bitmaps = [];
  bitmapsMade = [];
  page = new Emitter();
  hidden = false;
  artWidths.set(KEY, 60);
  vi.stubGlobal("HTMLImageElement", FakeImage);
  vi.stubGlobal("document", {
    createElement: () => {
      const canvas = new FakeCanvas();
      canvases.push(canvas);
      return canvas;
    },
    addEventListener: (type: string, fn: Listener) => page.on(type, fn),
    removeEventListener: (type: string, fn: Listener) => page.off(type, fn),
    get hidden() {
      return hidden;
    },
  });
  vi.stubGlobal(
    "createImageBitmap",
    (canvas: FakeCanvas) =>
      new Promise((resolve) =>
        bitmapsMade.push(() => {
          const bitmap = new FakeBitmap(canvas);
          bitmaps.push(bitmap);
          resolve(bitmap);
        }),
      ),
  );
});
afterEach(() => {
  artWidths.delete(KEY);
  vi.unstubAllGlobals();
});

describe("a canvas-drawn stage keeps its rig parts as pixels", () => {
  it("paints a part once, at its texture's size, and draws from that, not from the SVG image", () => {
    const { textures } = stage();
    const svg = new FakeImage("head");
    const t = texture(svg, 240, 180);
    textures.emit("addtexture", KEY, t);
    expect(canvases).toHaveLength(1);
    expect(canvases[0]).toMatchObject({ width: 240, height: 180 });
    expect(canvases[0].drawn).toEqual([{ image: svg, w: 240, h: 180 }]);
    expect(t.source[0].image).toBe(canvases[0]);
    expect(t.source[0].image).not.toBeInstanceOf(FakeImage);
  });

  it("hands the pixels over as a bitmap and lets the canvas go", async () => {
    const { textures } = stage();
    const t = texture(new FakeImage("head"));
    textures.emit("addtexture", KEY, t);
    await flush();
    expect(t.source[0].image).toBe(bitmaps[0]);
    expect(bitmaps[0].from).toBe(canvases[0]);
    expect(canvases[0].width).toBe(0);
  });

  it("always has pixels to draw while the bitmap takes over (a frame drawn in that moment failed on an empty canvas: the comic's Tidefin 2.0)", async () => {
    const { textures } = stage();
    const t = texture(new FakeImage("head"));
    textures.emit("addtexture", KEY, t);
    bitmapsMade.shift()!();
    // Every step of the promises in between, as another waiting one sees it.
    for (let step = 0; step < 10; step++) {
      const image = t.source[0].image as FakeCanvas | FakeBitmap;
      expect(image instanceof FakeCanvas && image.width === 0).toBe(false);
      await Promise.resolve();
    }
    expect(t.source[0].image).toBe(bitmaps[0]);
  });

  it("leaves alone what is not a rig part, or is pixels already", () => {
    const { textures } = stage();
    const other = texture(new FakeImage("court"));
    textures.emit("addtexture", "court-floor", other);
    const painted = texture(new FakeCanvas());
    textures.emit("addtexture", KEY, painted);
    expect(canvases).toHaveLength(0);
    expect(other.source[0].image).toBeInstanceOf(FakeImage);
  });

  it("paints again from the SVG when the page is shown after being hidden (Safari can drop a canvas's pixels)", async () => {
    const { textures } = stage();
    const svg = new FakeImage("head");
    const t = texture(svg);
    textures.emit("addtexture", KEY, t);
    await flush();
    hidden = true;
    page.emit("visibilitychange");
    expect(canvases).toHaveLength(1);
    hidden = false;
    page.emit("visibilitychange");
    expect(canvases).toHaveLength(2);
    expect(canvases[1].drawn).toEqual([{ image: svg, w: 120, h: 90 }]);
    expect(t.source[0].image).toBe(canvases[1]);
    // The pixels it replaces are let go.
    expect(bitmaps[0].closed).toBe(true);
    await flush();
    expect(t.source[0].image).toBe(bitmaps[1]);
  });

  it("never lets a slow hand-over replace newer pixels", async () => {
    const { textures } = stage();
    const t = texture(new FakeImage("head"));
    textures.emit("addtexture", KEY, t);
    // Painted again before the first bitmap is made.
    page.emit("visibilitychange");
    const first = bitmapsMade.shift()!;
    first();
    await new Promise((r) => setTimeout(r, 0));
    expect(t.source[0].image).toBe(canvases[1]);
    expect(bitmaps[0].closed).toBe(true);
    await flush();
    expect(t.source[0].image).toBe(bitmaps[1]);
    expect(bitmaps[1].closed).toBe(false);
  });

  it("lets a removed part's pixels go, and everything when the scene ends", async () => {
    const { textures, events } = stage();
    const t = texture(new FakeImage("head"));
    textures.emit("addtexture", KEY, t);
    await flush();
    textures.emit("removetexture", KEY);
    expect(bitmaps[0].closed).toBe(true);
    // Gone: the page shown again paints nothing.
    page.emit("visibilitychange");
    expect(canvases).toHaveLength(1);

    const other = texture(new FakeImage("body"));
    textures.emit("addtexture", KEY, other);
    await flush();
    events.emit("destroy");
    expect(bitmaps[1].closed).toBe(true);
    expect(textures.count("addtexture")).toBe(0);
    expect(textures.count("removetexture")).toBe(0);
    expect(page.count("visibilitychange")).toBe(0);
  });
});
