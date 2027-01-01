import { expect, it } from "vitest";
import type { G } from "../../apps/client/src/fx-kits";
import {
  fireDrake,
  windingUp,
} from "../../apps/client/src/ultimate-fx/fire-drake";
import { HIDE } from "../../apps/client/src/ultimate-fx/fire-drake-tones";

type Pt = { x: number; y: number };
const PATH = windingUp({
  x: 0,
  foot: 0,
  top: -500,
  round: 72,
  turns: 2.4,
  start: Math.PI,
});

/** The lengths of its body drawn behind the column and before it, each from
 * edge to edge: its hide is stripes side by side, its flank the first (the
 * upper edge) and the last (the lower). */
function body(head: number) {
  const lengths: Pt[][] = [];
  for (const half of ["behind", "before"] as const) {
    // Its head comes last, and has a line of its own.
    let headed = false,
      stripe: Pt[][] | undefined;
    const flanks: Pt[][][] = [];
    const g = new Proxy({} as Record<string, unknown>, {
      get: (_, name) => (value: unknown) => {
        if (name === "strokePoints") headed = true;
        if (name === "fillStyle") {
          stripe = value === HIDE.flank && !headed ? [] : undefined;
          if (stripe) flanks.push(stripe);
        }
        if (name === "fillPoints") stripe?.push([...(value as Pt[])]);
        return g;
      },
    }) as unknown as G;
    fireDrake(g, PATH, head, half, 1, 1);
    const drawn = flanks.filter((pieces) => pieces.length > 0),
      upper = drawn[0] ?? [],
      lower = drawn[drawn.length - 1] ?? [];
    expect(lower.length).toBe(upper.length);
    upper.forEach((band, n) => {
      // A band: down its one edge and back up its other.
      const last = band.length - 1,
        foot = lower[n];
      for (let k = 1; k <= last - k; k++)
        lengths.push([
          band[k - 1],
          band[k],
          foot[last - k],
          foot[last - k + 1],
        ]);
    });
  }
  return lengths;
}

it("the drake's body is whole wherever it winds round the column", () => {
  const key = (a: Pt, b: Pt) =>
    [a.x, a.y, b.x, b.y].map((n) => n.toFixed(3)).join();
  for (let head = 0.1; head < 1.5; head += 0.007) {
    const lengths = body(head),
      begins = new Set(lengths.map(([a, , , d]) => key(a, d))),
      ends = new Set(lengths.map(([, b, c]) => key(b, c)));
    // Every length but the last is met by the next: one tail, no cut.
    const loose = [...ends].filter((end) => !begins.has(end));
    expect(loose.length, `head at ${head.toFixed(3)}`).toBe(1);
  }
});

it("is thin where its tail's flame begins, not cut off", () => {
  // Past 0.62 the whole of it is off the floor.
  for (let head = 0.7; head < 1.5; head += 0.05) {
    const widths = body(head).map(([, b, c]) =>
      Math.hypot(b.x - c.x, b.y - c.y),
    );
    expect(Math.min(...widths), `head at ${head.toFixed(2)}`).toBeLessThan(4);
    expect(Math.max(...widths), `head at ${head.toFixed(2)}`).toBeGreaterThan(
      20,
    );
  }
});

it("sweeps round where it folds back at the column's side", () => {
  // The way across its body, from one end of a length to the other.
  const across = (a: Pt, b: Pt) => Math.atan2(b.y - a.y, b.x - a.x);
  for (let head = 0.7; head < 1.5; head += 0.007)
    for (const [a, b, c, d] of body(head)) {
      // Its very tip has no width, so no way across.
      if (Math.hypot(b.x - c.x, b.y - c.y) < 0.1) continue;
      const turn = across(b, c) - across(a, d),
        turned = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
      expect(turned, `head at ${head.toFixed(3)}`).toBeLessThan(0.26);
    }
});

it("its head is drawn whole over the column, faint as it comes, or not at all", () => {
  /** How strong each outline of a half is: its tail's flame, then its head. */
  const outlines = (half: "behind" | "before", headed?: number) => {
    const all: number[] = [];
    let line = 0;
    const g = new Proxy({} as Record<string, unknown>, {
      get:
        (_, name) =>
        (...value: unknown[]) => {
          if (name === "lineStyle") line = value[2] as number;
          if (name === "strokePoints") all.push(line);
          return g;
        },
    }) as unknown as G;
    fireDrake(g, (k) => ({ ...PATH(k), headed }), 0.9, half, 1, 1);
    return all;
  };
  // Behind the column its edge would cut the horns off: never there.
  expect(outlines("behind", 1)).toEqual(outlines("behind", 0));
  const without = outlines("before", 0).length,
    head = (headed?: number) => outlines("before", headed).slice(without);
  expect(head(1).length).toBeGreaterThan(0);
  expect(new Set(head(1))).toEqual(new Set([1]));
  expect(head()).toEqual(head(1));
  expect(new Set(head(0.5))).toEqual(new Set([0.5]));
});
