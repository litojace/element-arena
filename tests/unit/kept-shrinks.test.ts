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

  it("lets the longest unused go when they fill their room", () => {
    const kept = new KeptShrinks(),
      crowd = Array.from({ length: 40 }, () => picture(500));
    const first = kept.at(crowd[0], 0.4);
    // The first is drawn all along; the others come and go.
    for (const p of crowd) {
      kept.at(p, 0.4);
      kept.at(crowd[0], 0.4);
    }
    expect(kept.at(crowd[0], 0.4)).toBe(first);
    const pixels = made.reduce((sum, c) => sum + c.width * c.height, 0);
    // (The halves each was blended from are let go with the frame.)
    const halves = crowd.length * 250 * 250;
    expect(pixels - halves).toBeLessThanOrEqual(6_000_000);
    expect(first.width).toBe(500);
  });

  it("draws anything that may change, or is part of a picture, as asked", () => {
    const drawn: unknown[][] = [];
    const g = {
      imageSmoothingQuality: "high",
      getTransform: () => ({ a: 0.4, b: 0, c: 0, d: 0.4 }),
      drawImage: (...a: unknown[]) =>
        void drawn.push([g.imageSmoothingQuality, ...a]),
    };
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
