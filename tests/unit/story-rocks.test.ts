// Upside down on its head, it rocks on it (ComicActor.rocks) and comes to rest.
import { describe, expect, it, vi } from "vitest";
import { rocksAt } from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

vi.mock("phaser", () => ({ default: {} }));

const rocks = { by: 3, every: 1100, times: 3 },
  actor = { rocks } as ComicActor;
const most = (from: number, to: number) =>
  Math.max(
    ...Array.from({ length: 40 }, (_, i) =>
      Math.abs(rocksAt(actor, from + ((to - from) * i) / 40)),
    ),
  );

describe("one who rocks on its head", () => {
  it("sets off from where it stands, and comes to rest there", () => {
    expect(rocksAt(actor, 0)).toBe(0);
    expect(rocksAt(actor, 3300)).toBe(0);
    expect(rocksAt(actor, 9000)).toBe(0);
    expect(rocksAt({} as ComicActor, 500)).toBe(0);
  });
  it("waits until it is down", () => {
    const later = { rocks: { ...rocks, at: 1600 } } as ComicActor;
    expect(rocksAt(later, 1500)).toBe(0);
    expect(rocksAt(later, 1875)).toBe(rocksAt(actor, 275));
  });
  it("goes to both sides, less each time", () => {
    expect(rocksAt(actor, 275)).toBeGreaterThan(0);
    expect(rocksAt(actor, 825)).toBeLessThan(0);
    expect(most(0, 1100)).toBeLessThanOrEqual(3);
    expect(most(1100, 2200)).toBeLessThan(most(0, 1100));
    expect(most(2200, 3300)).toBeLessThan(most(1100, 2200));
  });
});
