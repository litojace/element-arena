import { describe, expect, it } from "vitest";
import {
  edgeLeft,
  struckEdge,
} from "../../apps/client/src/ultimate-fx/floor-edge";
import { Lingering } from "../../apps/client/src/lingering";

const FRAME = 1 / 60;
/** `fades` frame by frame over its first `seconds`. */
const over = (seconds: number, fades: (t: number) => number) =>
  Array.from({ length: Math.round(seconds / FRAME) + 1 }, (_, i) =>
    fades(i * FRAME),
  );

describe("the edge of a hit's area", () => {
  it.each([
    ["one blow", struckEdge, 0.35],
    ["a zone that is over", edgeLeft, 0.16],
  ])("after %s goes first, with a fade", (_, edge, gone) => {
    const seen = over(1, edge);
    expect(seen[0]).toBe(1);
    expect(edge(gone)).toBe(0);
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]).toBeLessThanOrEqual(seen[i - 1]);
      expect(seen[i - 1] - seen[i]).toBeLessThan(0.2);
    }
  });
  it("is whole as the blow lands, so where it hit is read", () => {
    expect(struckEdge(0.1)).toBe(1);
  });
});

describe("something live that is over", () => {
  it("fades as it last was, and never cuts", () => {
    const flood = new Lingering<number>(0.5);
    expect(flood.follow(undefined, 9.9)).toBeUndefined();
    expect(flood.follow(0.7, 10)).toEqual({ it: 0.7, seen: 10, left: 1 });
    let was = 1;
    for (let t = 10 + FRAME; t < 10.49; t += FRAME) {
      const { it: rise, left } = flood.follow(undefined, t)!;
      expect(rise).toBe(0.7);
      expect(left).toBeLessThanOrEqual(was);
      expect(was - left).toBeLessThan(0.1);
      was = left;
    }
    expect(was).toBeLessThan(0.02);
    expect(flood.follow(undefined, 10.5)).toBeUndefined();
  });
  it("is forgotten when time goes back: another fight never had it", () => {
    const flood = new Lingering<number>(0.5);
    flood.follow(1, 100);
    expect(flood.follow(undefined, 2)).toBeUndefined();
    expect(flood.follow(undefined, 100.1)).toBeUndefined();
  });
});
