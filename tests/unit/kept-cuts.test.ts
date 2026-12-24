import { describe, expect, it, vi } from "vitest";
import { keptCuts } from "../../apps/client/src/graphics-list/kept-cuts";
import { Earcut } from "./phaser-pipeline";

let seed = 20261224;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
type Corners = ArrayLike<number>;

/** A flame's or a leaf's kind of shape: round a middle, in and out. */
function lobes(n: number) {
  const reach = Array.from({ length: n }, () => 20 + random() * 60),
    phase = random() * 6;
  return (t: number) =>
    reach.flatMap((r, i) => {
      const a = (i / n) * Math.PI * 2 + t * 0.4,
        d = r + Math.sin(t * 3 + phase + i * 2.1) * 9;
      return [200 + t * 30 + Math.cos(a) * d, 100 + Math.sin(a) * d];
    });
}
/** How many of the triangles have the point inside. */
function covers(flat: number[], cut: Corners, x: number, y: number) {
  let n = 0;
  for (let i = 0; i < cut.length; i += 3) {
    const side = [0, 1, 2].map((k) => {
      const a = cut[i + k] * 2,
        b = cut[i + ((k + 1) % 3)] * 2;
      return (
        (flat[b] - flat[a]) * (y - flat[a + 1]) -
        (flat[b + 1] - flat[a + 1]) * (x - flat[a])
      );
    });
    if (side.every((s) => s > 0) || side.every((s) => s < 0)) n++;
  }
  return n;
}

describe("cuts kept from frame to frame", () => {
  it("covers a shape that moves, turns and bends as earcut does, asking it seldom", () => {
    const earcut = vi.fn(Earcut),
      cutOf = keptCuts(earcut);
    let drawn = 0;
    for (let shape = 0; shape < 25; shape++) {
      const at = lobes(6 + Math.floor(random() * 20));
      for (let frame = 0; frame < 60; frame++, drawn++) {
        const flat = at(frame / 60),
          kept = cutOf(flat),
          own = Earcut(flat);
        expect(kept.length).toBe(own.length);
        for (let i = 0; i < 12; i++) {
          const x = 100 + random() * 230,
            y = random() * 200;
          expect(covers(flat, kept, x, y)).toBe(covers(flat, own, x, y));
        }
      }
    }
    expect(earcut.mock.calls.length).toBeLessThan(drawn / 5);
  });

  it("cuts again once a kept cut would reach outside the shape", () => {
    // Dented at its first corner, then at its second: no cut fits both.
    const earcut = vi.fn(Earcut),
      cutOf = keptCuts(earcut),
      dented = [0, 0, 3, 7, 10, 10, 0, 10];
    cutOf([7, 7, 10, 0, 10, 10, 0, 10]);
    expect([...cutOf(dented)]).toEqual([...Earcut(dented)]);
    expect(earcut).toHaveBeenCalledTimes(2);
  });

  it("knows a closed shape from an open one, and never keeps a cut that left points out", () => {
    const earcut = vi.fn(Earcut),
      cutOf = keptCuts(earcut),
      open = [0, 0, 10, 0, 10, 4, 4, 4, 4, 10, 0, 10],
      closed = [...open, 0, 0],
      twice = [0, 0, 10, 0, 10, 0, 10, 4, 4, 4, 4, 10, 0, 10];
    for (const [flat, asked] of [
      [open, 1],
      [closed, 2],
      [twice, 3],
      [open, 3],
      [closed, 3],
      [twice, 4],
    ] as const) {
      expect([...cutOf(flat)]).toEqual([...Earcut(flat)]);
      expect(earcut).toHaveBeenCalledTimes(asked);
    }
  });

  it("leaves a shape that crosses itself to earcut every time it turns over", () => {
    const earcut = vi.fn(Earcut),
      cutOf = keptCuts(earcut),
      square = [0, 0, 10, 0, 10, 10, 0, 10],
      bowtie = [0, 0, 10, 10, 10, 0, 0, 10];
    cutOf(square);
    expect([...cutOf(bowtie)]).toEqual([...Earcut(bowtie)]);
    expect(earcut).toHaveBeenCalledTimes(2);
  });
});
