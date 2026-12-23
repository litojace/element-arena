import { expect, it } from "vitest";
import type { G } from "../../apps/client/src/fx-kits";
import {
  fireDrake,
  type DrakePath,
} from "../../apps/client/src/ultimate-fx/fire-drake";
import { FIRE } from "../../apps/client/src/ultimate-fx/flames";

type Pt = { x: number; y: number };
const PATH: DrakePath = {
  x: 0,
  foot: 0,
  top: -500,
  round: 56,
  turns: 2.4,
  start: Math.PI,
};

/** The lengths of its dark outline drawn behind the column and before it. */
function outline(head: number) {
  let color = 0;
  const lengths: Pt[][] = [];
  const g = new Proxy({} as Record<string, unknown>, {
    get: (_, name) =>
      name === "fillStyle"
        ? (c: number) => ((color = c), g)
        : name === "fillPoints"
          ? (points: Pt[]) => {
              if (color === FIRE.ink && points.length === 4)
                lengths.push(points);
              return g;
            }
          : () => g,
  }) as unknown as G;
  for (const half of ["behind", "before"] as const)
    fireDrake(g, PATH, head, half, 1, 1);
  return lengths;
}

it("the drake's body is whole wherever it winds round the column", () => {
  const key = (a: Pt, b: Pt) =>
    [a.x, a.y, b.x, b.y].map((n) => n.toFixed(3)).join();
  for (let head = 0.1; head < 1.5; head += 0.007) {
    const lengths = outline(head),
      begins = new Set(lengths.map(([a, , , d]) => key(a, d))),
      ends = new Set(lengths.map(([, b, c]) => key(b, c)));
    // Every length but the last is met by the next: one tail, no cut.
    const loose = [...ends].filter((end) => !begins.has(end));
    expect(loose.length, `head at ${head.toFixed(3)}`).toBe(1);
  }
});

it("its tail ends in a point, not a cut edge", () => {
  // Past 0.62 the whole of it is off the floor.
  for (let head = 0.7; head < 1.5; head += 0.05) {
    const widths = outline(head).map(([, b, c]) =>
      Math.hypot(b.x - c.x, b.y - c.y),
    );
    expect(Math.min(...widths), `head at ${head.toFixed(2)}`).toBeLessThan(0.5);
  }
});

it("rounds its body off where it folds back at the column's side", () => {
  let round = 0;
  const g = new Proxy({} as Record<string, unknown>, {
    get: (_, name) => (_x: number, _y: number, w?: number) => {
      if (name === "fillEllipse" && w! > 20) round++;
      return g;
    },
  }) as unknown as G;
  fireDrake(g, PATH, 1, "before", 1, 1);
  expect(round).toBeGreaterThan(0);
});
