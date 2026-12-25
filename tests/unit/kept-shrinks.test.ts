import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  KeptShrinks,
  blendsLikeChromium,
  drawFromKept,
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
  let made: { width: number; height: number }[];
  beforeEach(() => {
    made = [];
    vi.stubGlobal("document", {
      createElement: () => {
        const c = {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage() {} }),
        };
        made.push(c);
        return c;
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("takes a picture from itself near its own size, then ever further down", () => {
    expect(halvingsAt(1)).toBe(0);
    expect(halvingsAt(0.7072)).toBe(0);
    expect(halvingsAt(0.5)).toBe(0.5);
    expect(halvingsAt(Math.SQRT1_2 / 2)).toBe(1);
    expect(halvingsAt(0.25)).toBe(1.5);
  });

  it("makes each picture once for a scale, however often it is drawn", () => {
    const kept = new KeptShrinks(),
      tree = picture(300);
    const first = kept.at(tree, 0.4),
      canvases = made.length;
    for (let i = 0; i < 1000; i++) expect(kept.at(tree, 0.4)).toBe(first);
    expect(made).toHaveLength(canvases);
    expect(kept.at(tree, 0.3)).not.toBe(first);
  });

  it("never makes a picture in use again, even in a crowd too big to keep", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const kept = new KeptShrinks(),
      crowd = Array.from({ length: 40 }, () => picture(500));
    const frame = () => crowd.map((p) => kept.at(p, 0.4));
    const first = frame(),
      canvases = made.length;
    // (Each 250,000 pixels: 24 fill the room, the rest draw themselves.)
    expect(first.filter(Boolean)).toHaveLength(24);
    for (let i = 1; i <= 600; i++) {
      now.mockReturnValue(i * 16);
      expect(frame()).toEqual(first);
    }
    expect(made).toHaveLength(canvases);
    // They leave: who comes next has their room.
    now.mockReturnValue(60_000);
    expect(kept.at(picture(500), 0.4)).toBeDefined();
    expect(first[0]!.width).toBe(0);
  });

  it("makes a picture again at a scale it let go for another", () => {
    // (Fishing zooms in and out again: the Plaza then drew from canvases
    // already emptied, and each of those frames broke off, 25 Dec.)
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const kept = new KeptShrinks(),
      tree = picture(500);
    kept.at(tree, 0.4);
    now.mockReturnValue(1000);
    for (let i = 0; i < 23; i++) kept.at(picture(500), 0.4);
    // The room is full, and the tree the longest unused: it makes way for
    // itself at another scale.
    now.mockReturnValue(2500);
    expect(kept.at(tree, 0.3)?.width).toBeGreaterThan(0);
    expect(kept.at(tree, 0.4)?.width).toBeGreaterThan(0);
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
