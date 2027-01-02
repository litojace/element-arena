import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { artWidths } from "../../apps/client/src/animation/assets";
import { keepRigPartsAsPixels } from "../../apps/client/src/animation/rig-raster";
import { textureResolution } from "../../apps/client/src/animation/rig-textures";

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
      // (Its size on this canvas: the last two of the 5 or the 9.)
      drawImage: (image: unknown, ...at: number[]) =>
        this.drawn.push({ image, w: at.at(-2)!, h: at.at(-1)! }),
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
  const pixels = keepRigPartsAsPixels({ textures, events } as never);
  return { textures, events, pixels };
};
const texture = (image: unknown, width = 120, height = 90) => {
  const frame = { width, height };
  return {
    source: [{ image, width, height, resolution: 1 }],
    frame,
    get: () => ({
      setSize: (w: number, h: number) =>
        Object.assign(frame, { width: w, height: h }),
    }),
  };
};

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

  it("draws a small figure's part from a copy halved down to its size, in its place", async () => {
    const { textures, pixels } = stage();
    const t = texture(new FakeImage("head"), 480, 360);
    textures.emit("addtexture", KEY, t);
    await flush();
    pixels.setShare(KEY, 0.2);
    // Halved on the way (to 240, 120), so no pixel is skipped, and never
    // more than halved in one step.
    const steps = canvases.slice(1).map((c) => c.drawn[0]);
    expect(steps.map((s) => s.w)).toEqual([240, 120, 96]);
    const small = canvases.at(-1)!;
    expect(t.source[0]).toMatchObject({ image: small, width: 96, height: 72 });
    // Drawn as big as before: the frame and the resolution shrink together.
    expect(t.frame).toEqual({ width: 96, height: 72 });
    expect(t.source[0].resolution).toBeCloseTo(0.2);
    // The copies on the way are let go; the full pixels are kept.
    expect(canvases.slice(1, -1).map((c) => c.width)).toEqual([0, 0]);
    expect(bitmaps[0].closed).toBe(false);

    // The same size again paints nothing; the full size lets the copy go.
    const painted = canvases.length;
    pixels.setShare(KEY, 0.2);
    expect(canvases).toHaveLength(painted);
    pixels.setShare(KEY, 1);
    expect(t.source[0]).toMatchObject({ image: bitmaps[0], width: 480 });
    expect(t.source[0].resolution).toBeCloseTo(1);
    expect(small.width).toBe(0);
  });

  it("keeps a part shrunk when it is painted again, and big enough to know its size", async () => {
    const { textures, pixels } = stage();
    const t = texture(new FakeImage("head"), 480, 360);
    textures.emit("addtexture", KEY, t);
    pixels.setShare(KEY, 0.01);
    // (The art is 60 wide: under 1.1 px a unit a texture's resolution
    // reads as 1, and the part would be drawn at the wrong size.)
    expect(t.source[0].width).toBeGreaterThan(66);
    await flush();
    page.emit("visibilitychange");
    expect(t.source[0].width).toBeGreaterThan(66);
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

  describe("a part from a sheet of many (a comic's)", () => {
    const cell = { x: 10, y: 20, width: 120, height: 90 };
    /** A stage one is added to, and its texture. */
    const withPart = (from = cell) => {
      const made = stage();
      let t!: ReturnType<typeof texture>;
      Object.assign(made.textures, {
        addImage: (_: string, canvas: FakeCanvas) =>
          (t = texture(canvas, canvas.width, canvas.height)),
      });
      const sheet = new FakeImage("sheet");
      made.pixels.add(KEY, sheet as never, from);
      return { ...made, sheet, t };
    };

    it("is painted from its cell, and nothing keeps the sheet", async () => {
      const { t, sheet } = withPart();
      await flush();
      expect(canvases[0].drawn).toEqual([{ image: sheet, w: 120, h: 90 }]);
      expect(t.source[0].image).toBe(bitmaps[0]);
      // Shown again, the page has no drawing of it: who added it does so.
      page.emit("visibilitychange");
      expect(canvases).toHaveLength(1);
    });

    it("is painted again in its place, as small as it was drawn", async () => {
      const { t, sheet, pixels } = withPart();
      await flush();
      pixels.setShare(KEY, 0.6);
      const small = t.source[0].image as FakeCanvas;
      pixels.add(KEY, sheet as never, cell);
      await flush();
      expect(bitmaps[0].closed).toBe(true);
      expect(bitmaps[1].closed).toBe(false);
      expect(small.width).toBe(0);
      expect(t.source[0].image).not.toBe(small);
      expect(t.source[0].width).toBeCloseTo(72);
      pixels.setShare(KEY, 1);
      expect(t.source[0].image).toBe(bitmaps[1]);
    });

    it("still knows its size held and drawn at the least, whatever size it is", () => {
      // A rounding error under that size drew the story's owl a tenth too big
      // on one playing of a panel, and right on the next (2 Jan 2027).
      const lost: string[] = [];
      for (let art = 20; art < 90; art += 0.7)
        for (const zoom of [3.1, 4, 5.8]) {
          artWidths.set(KEY, art);
          const width = Math.round(art * zoom);
          const { pixels, t } = withPart({ ...cell, width });
          const knows = (when: string) => {
            const drawn = t.source[0].width;
            if (textureResolution(KEY, drawn) !== drawn / art)
              lost.push(`${art} at ${zoom}, ${when}`);
          };
          pixels.setShare(KEY, 0.01);
          knows("drawn");
          pixels.hold(KEY, 0.01);
          knows("held");
        }
      expect(lost).toEqual([]);
    });
  });

  describe("painted finer when its stage grows", () => {
    const SVG = `data:image/svg+xml;base64,${btoa('<svg width="60" height="45"><path d="M0 0"/></svg>')}`;
    const asset = { key: KEY, url: SVG, width: 60, height: 45 } as never;
    let decode: (image: FakeImage & { src: string }) => Promise<void>;
    beforeEach(() => {
      decode = async () => {};
      vi.stubGlobal(
        "Image",
        class extends FakeImage {
          src = "";
          constructor() {
            super("finer");
          }
          decode() {
            return decode(this);
          }
        },
      );
    });

    it("paints the drawing again at the new size, in the same texture", async () => {
      const { textures, pixels } = stage();
      const t = texture(new FakeImage("head"));
      textures.emit("addtexture", KEY, t);
      await flush();
      const done = pixels.sharpen([asset], 5);
      await done;
      expect(canvases).toHaveLength(2);
      expect(canvases[1]).toMatchObject({ width: 300, height: 225 });
      expect(canvases[1].drawn[0]).toMatchObject({ w: 300, h: 225 });
      // Decoded at that size, never the old picture stretched.
      const drawn = canvases[1].drawn[0].image as { name: string; src: string };
      expect(drawn.name).toBe("finer");
      expect(atob(drawn.src.split(",")[1])).toContain('width="300px"');
      // The rig's image keeps its size: more pixels an art unit, no more.
      expect(t.source[0]).toMatchObject({
        width: 300,
        height: 225,
        resolution: 5,
      });
      expect(t.frame).toEqual({ width: 300, height: 225 });
      expect(bitmaps[0].closed).toBe(true);
    });

    it("leaves alone a part as fine already, and never paints coarser", async () => {
      const { textures, pixels } = stage();
      const t = texture(new FakeImage("head"), 300, 225);
      textures.emit("addtexture", KEY, t);
      await pixels.sharpen([asset], 5);
      await pixels.sharpen([asset], 2);
      expect(canvases).toHaveLength(1);
    });

    it("drops a finer picture nobody wants any more", async () => {
      const { textures, pixels } = stage();
      const t = texture(new FakeImage("head"));
      textures.emit("addtexture", KEY, t);
      let arrive!: () => void;
      decode = () => new Promise((done) => (arrive = done));
      // The look was let go while its picture decoded.
      const gone = pixels.sharpen([asset], 5);
      textures.emit("removetexture", KEY);
      arrive();
      await gone;
      expect(canvases).toHaveLength(1);
    });

    it("keeps the part it has when the finer one will not decode, and says so", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const { textures, pixels } = stage();
      const t = texture(new FakeImage("head"));
      textures.emit("addtexture", KEY, t);
      decode = () => Promise.reject(new Error("no memory"));
      await pixels.sharpen([asset], 5);
      expect(t.source[0]).toMatchObject({ width: 120, resolution: 1 });
      expect(warn.mock.calls[0][0]).toContain(
        `${KEY} did not decode at 300×225`,
      );
      warn.mockRestore();
    });
  });
});
