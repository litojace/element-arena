import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { RestPicture } from "../../apps/client/src/plaza/animals/rest-picture";

/*
 * The Plaza's corgi and cat at rest are kept as one picture, painted again a
 * few times a second: drawn whole every frame, the two of them cost a
 * slow phone about one frame in twenty (1 Jan, docs/plaza-animals.md).
 */
const realDocument = (globalThis as any).document;
const view = (m: { a: number; d: number; e: number; f: number }) => {
  const laid: [number, number][] = [];
  const g: any = {
    getTransform: () => ({ b: 0, c: 0, ...m }),
    save() {},
    restore() {},
    setTransform() {},
    clearRect() {},
    drawImage: (_c: unknown, x: number, y: number) => laid.push([x, y]),
  };
  return { g, laid };
};
beforeEach(() => {
  (globalThis as any).document = {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => view({ a: 1, d: 1, e: 0, f: 0 }).g,
    }),
  };
});
afterAll(() => {
  (globalThis as any).document = realDocument;
});

describe("an animal's picture at rest", () => {
  /** Draws made in the second after it has settled, at 60 frames a second. */
  const draws = (pose: (i: number) => string) => {
    const picture = new RestPicture(),
      { g } = view({ a: 2, d: 2, e: 0.5, f: 0.25 });
    let n = 0;
    for (let i = 0; i < 120; i++)
      picture.show(g, { x: 50, y: 60 }, i / 60, pose(i), 12, () => {
        if (i >= 60) n++;
      });
    return n;
  };
  it("is painted a few times a second, not every frame", () => {
    expect(draws(() => "sit")).toBeLessThanOrEqual(13);
    expect(draws(() => "sit")).toBeGreaterThanOrEqual(10);
  });
  it("is drawn every frame on the move and while it changes its pose", () => {
    expect(draws(() => "")).toBe(60);
    expect(draws((i) => `pose ${Math.floor(i / 10)}`)).toBe(60);
  });
  it("lands on whole pixels, wherever the camera goes", () => {
    const picture = new RestPicture(),
      at = { x: 50.3, y: 60.7 };
    let painted = 0;
    const show = (e: number, now: number) => {
      const v = view({ a: 2, d: 2, e, f: 0 });
      painted = 0;
      picture.show(v.g, at, now, "sit", 12, () => painted++);
      for (const px of v.laid[0] ?? [])
        expect(Math.abs(px - Math.round(px))).toBeLessThan(0.07);
      return v.laid[0];
    };
    show(0, 0);
    const first = show(0, 1);
    expect(show(7, 1.01)[0] - first[0]).toBeCloseTo(7, 6);
    expect(painted).toBe(0);
    // Half a pixel on, the same picture would be smoothed again.
    show(7.5, 1.02);
    expect(painted).toBe(1);
  });
  it("starts on a new pose from where it was a frame ago", () => {
    const picture = new RestPicture(),
      { g } = view({ a: 2, d: 2, e: 0, f: 0 }),
      drawn: [string, number][] = [];
    for (let i = 0; i <= 100; i++) {
      const pose = i < 100 ? "sit" : "";
      picture.show(g, { x: 50, y: 60 }, i / 60, pose, 12, () =>
        drawn.push([pose, i]),
      );
    }
    expect(drawn.slice(-2)).toEqual([
      ["sit", 99],
      ["", 100],
    ]);
  });
});
