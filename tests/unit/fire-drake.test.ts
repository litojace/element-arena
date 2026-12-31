import { expect, it } from "vitest";
import type { G } from "../../apps/client/src/fx-kits";
import {
  fireDrake,
  windingUp,
} from "../../apps/client/src/ultimate-fx/fire-drake";
import { FIRE } from "../../apps/client/src/fire/tones";

type Pt = { x: number; y: number };
const PATH = windingUp({
  x: 0,
  foot: 0,
  top: -500,
  round: 72,
  turns: 2.4,
  start: Math.PI,
});

/** The lengths of its body drawn behind the column and before it. */
function body(head: number) {
  let color = 0,
    // Its head comes last, and has a line of its own.
    headed = false;
  const lengths: Pt[][] = [];
  const g = new Proxy({} as Record<string, unknown>, {
    get: (_, name) =>
      name === "fillStyle"
        ? (c: number) => ((color = c), g)
        : name === "strokePoints"
          ? () => ((headed = true), g)
          : name === "fillPoints"
            ? (points: Pt[]) => {
                // A band: down its one edge and back up its other.
                const last = points.length - 1;
                if (color === FIRE.deep && !headed)
                  for (let i = 1; i <= last - i; i++)
                    lengths.push([
                      points[i - 1],
                      points[i],
                      points[last - i],
                      points[last - i + 1],
                    ]);
                return g;
              }
            : () => g,
  }) as unknown as G;
  for (const half of ["behind", "before"] as const) {
    headed = false;
    fireDrake(g, PATH, head, half, 1, 1);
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

it("its tail ends in a point, not a cut edge", () => {
  // Past 0.62 the whole of it is off the floor.
  for (let head = 0.7; head < 1.5; head += 0.05) {
    const widths = body(head).map(([, b, c]) =>
      Math.hypot(b.x - c.x, b.y - c.y),
    );
    expect(Math.min(...widths), `head at ${head.toFixed(2)}`).toBeLessThan(0.5);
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
