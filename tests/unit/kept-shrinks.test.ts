import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  KeptShrinks,
  SETTLED_FRAMES,
  blendsLikeChromium,
  drawFromKept,
  keptFor,
  halvingsAt,
  type StillPicture,
} from "../../apps/client/src/plaza/kept-shrinks";

/*
 * The Plaza's shrunk pictures, made once and kept (60 to 140 a frame were
 * made again by the browser, 24 Dec). Their pixels: the visual spec
 * plaza-kept-pictures.
 */
const picture = (width: number, height = width) =>
  ({ width, height }) as StillPicture;

describe("the Plaza's kept shrunk pictures", () => {
  /** The bitmaps made, in order. */
  let made: { width: number; height: number; close: () => void }[];
  beforeEach(() => {
    made = [];
    vi.stubGlobal(
      "OffscreenCanvas",
      class {
        constructor(
          public width: number,
          public height: number,
        ) {}
        getContext = () => ({ drawImage() {} });
        transferToImageBitmap() {
          const { width, height } = this,
            bitmap = { width, height, close: vi.fn() };
          made.push(bitmap);
          return bitmap;
        }
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("takes a picture from itself near its own size, then ever further down", () => {
    expect(halvingsAt(1)).toBe(0);
    expect(halvingsAt(0.7072)).toBe(0);
    expect(halvingsAt(0.5)).toBe(0.5);
    expect(halvingsAt(Math.SQRT1_2 / 2)).toBe(1);
    expect(halvingsAt(0.25)).toBe(1.5);
  });

  /** What is kept, and `frame(draws)`: one frame of the Plaza asking. */
  const plaza = () => {
    const kept = new KeptShrinks();
    let now = 0;
    const frame = (...draws: [StillPicture, number][]) => {
      kept.nextFrame((now += 16));
      return draws.map(([p, scale]) => kept.at(p, scale));
    };
    return { kept, frame, wait: (ms: number) => void (now += ms) };
  };

  it("makes each picture once for a scale, however often it is drawn", () => {
    const { frame } = plaza(),
      tree = picture(300);
    const [first] = frame([tree, 0.4]);
    for (let i = 0; i < 1000; i++) expect(frame([tree, 0.4])[0]).toBe(first);
    expect(made).toHaveLength(1);
    expect(frame([tree, 0.3])[0]).not.toBe(first);
  });

  it("makes one picture a frame: a crowd coming into view is no hitch", () => {
    const { frame } = plaza(),
      crowd = Array.from({ length: 12 }, () => picture(100)),
      draws = crowd.map((p): [StillPicture, number] => [p, 0.4]);
    for (let i = 1; i <= 12; i++) {
      // (The others draw themselves until their turn.)
      expect(frame(...draws).filter(Boolean)).toHaveLength(i);
      expect(made).toHaveLength(i);
    }
    frame(...draws);
    expect(made).toHaveLength(12);
  });

  it("draws a body that breathes from what it has, not a new picture a step", () => {
    // (A part of a champion walking: up to 32 were made of each, 25 Dec.)
    const { frame } = plaza(),
      part = picture(60, 52);
    for (let i = 0; i < 1200; i++)
      expect(frame([part, 0.31 + 0.02 * Math.sin(i / 9)])[0]).toBe(made[0]);
    expect(made).toHaveLength(1);
  });

  it("gives a size that has settled its own picture, for each of two trees", () => {
    const { frame } = plaza(),
      tree = picture(300);
    frame([tree, 0.4]);
    for (let i = 1; i < SETTLED_FRAMES; i++)
      expect(new Set(frame([tree, 0.42], [tree, 0.44]))).toEqual(
        new Set([made[0]]),
      );
    frame([tree, 0.42], [tree, 0.44]);
    const settled = frame([tree, 0.42], [tree, 0.44], [tree, 0.4]);
    expect(settled).toEqual([made[1], made[2], made[0]]);
    expect(new Set(settled).size).toBe(3);
  });

  it("never makes a picture in use again, even in a crowd too big to keep", () => {
    const { frame, kept, wait } = plaza(),
      crowd = Array.from({ length: 40 }, () => picture(500)),
      draws = crowd.map((p): [StillPicture, number] => [p, 0.4]);
    for (let i = 0; i < 40; i++) frame(...draws);
    // (Each 250,000 pixels: 24 fill the room, the rest draw themselves.)
    const first = frame(...draws);
    expect(first.filter(Boolean)).toHaveLength(24);
    for (let i = 1; i <= 600; i++) expect(frame(...draws)).toEqual(first);
    expect(made).toHaveLength(24);
    // They leave: who comes next has their room.
    wait(60_000);
    expect(frame([picture(500), 0.4])[0]).toBeDefined();
    expect(made[0]!.close).toHaveBeenCalledOnce();
    kept.release();
    for (const bitmap of made) expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it("asks a picture its size once, not at every draw", () => {
    // (From a bitmap that cost more than finding what is kept of it.)
    const { g } = canvas(),
      asked = vi.fn(() => 300),
      tree = Object.defineProperties({} as StillPicture, {
        width: { get: asked },
        height: { get: asked },
      }),
      { kept, frame } = plaza();
    drawFromKept(
      g as unknown as CanvasRenderingContext2D,
      kept,
      (s): s is StillPicture => s === tree,
    );
    const draw = g.drawImage as (...a: unknown[]) => void;
    frame();
    draw(tree, 1, 2, 300, 300);
    const once = asked.mock.calls.length;
    for (let i = 0; i < 50; i++) draw(tree, 1, 2, 300, 300);
    expect(asked).toHaveBeenCalledTimes(once);
  });

  it("never hands back a picture it let go, whatever is asked in what order", () => {
    // (Fishing zooms in and out again: the Plaza then drew from pictures
    // already emptied, and each of those frames broke off, 25 Dec.)
    const { frame, wait } = plaza(),
      crowd = Array.from({ length: 30 }, () => picture(500)),
      gone = () => made.filter((b) => vi.mocked(b.close).mock.calls.length);
    for (let i = 0; i < 3000; i++) {
      const [drawn] = frame([
        crowd[(i * 7) % 30]!,
        0.2 + ((i * 13) % 40) / 100,
      ]);
      expect(gone()).not.toContain(drawn);
      if (i % 50 === 49) wait(2500);
    }
    // (It did let some go, some for another size of the same picture.)
    expect(gone().length).toBeGreaterThan(20);
  });

  /** A canvas at 0.4, its drawImage on the prototype, as the browser's is. */
  const canvas = () => {
    const drawn: unknown[][] = [],
      native = {
        drawImage(this: { imageSmoothingQuality: string }, ...a: unknown[]) {
          drawn.push([this.imageSmoothingQuality, ...a]);
        },
      };
    const g = Object.assign(Object.create(native) as typeof native, {
      imageSmoothingQuality: "high",
      getTransform: () => ({ a: 0.4, b: 0, c: 0, d: 0.4 }),
    });
    return { g, native, drawn };
  };

  it("shows its draws to whoever watches the canvas's own drawImage", () => {
    // (The runway's night relight test saw none, and read it as unlit.)
    const { g, native } = canvas();
    drawFromKept(
      g as unknown as CanvasRenderingContext2D,
      new KeptShrinks(),
      (s): s is StillPicture => s === tree,
    );
    const tree = picture(300),
      watch = vi.fn();
    native.drawImage = watch;
    (g.drawImage as (...a: unknown[]) => void)(tree, 1, 2, 300, 300);
    (g.drawImage as (...a: unknown[]) => void)(picture(300), 1, 2, 300, 300);
    expect(watch).toHaveBeenCalledTimes(2);
  });

  it("tells whoever draws a picture their own way what it would draw", () => {
    const { g } = canvas(),
      [tree, screen] = [picture(300), picture(300)],
      ours = g as unknown as CanvasRenderingContext2D;
    expect(keptFor(ours, tree, 300, 300)).toBeUndefined();
    drawFromKept(ours, new KeptShrinks(), (s): s is StillPicture => s === tree);
    expect(keptFor(ours, tree, 300, 300)).toBe(made.at(-1));
    expect(keptFor(ours, screen, 300, 300)).toBeUndefined();
    // (At its own size it draws itself.)
    expect(keptFor(ours, tree, 750, 750)).toBeUndefined();
  });

  it("draws anything that may change, or is part of a picture, as asked", () => {
    const { g, drawn } = canvas();
    const [tree, screen] = [picture(300), picture(300)];
    drawFromKept(
      g as unknown as CanvasRenderingContext2D,
      new KeptShrinks(),
      (s): s is StillPicture => s === tree,
    );
    const draw = g.drawImage as (...a: unknown[]) => void;
    draw(screen, 1, 2, 300, 300);
    draw(tree, 0, 0, 9, 9, 1, 2, 9, 9);
    draw(tree, 1, 2, 300, 300);
    expect(drawn[0]).toEqual(["high", screen, 1, 2, 300, 300]);
    expect(drawn[1]).toEqual(["high", tree, 0, 0, 9, 9, 1, 2, 9, 9]);
    expect(drawn[2][0]).toBe("low");
    expect(drawn[2][1]).not.toBe(tree);
    expect(drawn[2].slice(2)).toEqual([1, 2, 300, 300]);
    expect(g.imageSmoothingQuality).toBe("high");
  });

  it("leaves Safari and Firefox to their own blend", () => {
    const chrome = "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0";
    expect(blendsLikeChromium(chrome)).toBe(true);
    for (const agent of [
      "AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0 Mobile Safari/604.1",
      "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15",
      "Gecko/20100101 Firefox/150.0",
    ])
      expect(blendsLikeChromium(agent)).toBe(false);
  });
});
