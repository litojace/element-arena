import { describe, expect, it } from "vitest";
import {
  drawFountainLive,
  fountainTime,
  gemFaces,
  jetHeight,
  upperFace,
} from "../../apps/client/src/plaza/plaza-fountain-water";

/*
 * The wishing fountain's gem (owner, 6 Dec: it looked like a flat sheet of
 * paper as it turned): a cut stone turned in 3D, never a card edge-on.
 */
const width = (spin: number) => {
  const xs = gemFaces(spin).flatMap((f) => f.pts.map((p) => p[0]));
  return Math.max(...xs) - Math.min(...xs);
};

describe("the fountain's gem", () => {
  const turns = Array.from({ length: 360 }, (_, i) => (i / 360) * Math.PI * 2);

  it("keeps its width all the way round", () => {
    const widths = turns.map(width);
    expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.9);
  });

  it("shows several facets, some lit and some in shade, at every turn", () => {
    for (const spin of turns) {
      const faces = gemFaces(spin);
      expect(faces.length).toBeGreaterThanOrEqual(8);
      const lit = faces.map((f) => f.lit);
      expect(Math.max(...lit) - Math.min(...lit)).toBeGreaterThan(0.3);
    }
  });

  it("is long and slender, as the fountain's first gem was", () => {
    for (const spin of turns) {
      const pts = gemFaces(spin).flatMap((f) => f.pts);
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const tall = Math.max(...ys) - Math.min(...ys),
        wide = Math.max(...xs) - Math.min(...xs);
      expect(tall / wide).toBeGreaterThan(1.6);
    }
  });

  it("is pointed at both ends", () => {
    for (const spin of turns) {
      const faces = gemFaces(spin);
      const pts = faces.flatMap((f) => f.pts);
      const top = Math.min(...pts.map((p) => p[1])),
        bottom = Math.max(...pts.map((p) => p[1]));
      // Each tip is one point, shared by several facets meeting there.
      for (const y of [top, bottom]) {
        const tip = pts.filter((p) => Math.abs(p[1] - y) < 1e-6);
        expect(new Set(tip.map((p) => p.join())).size).toBe(1);
        const near = pts.filter((p) => Math.abs(p[1] - y) < 4);
        expect(new Set(near.map((p) => p.join())).size).toBe(1);
        expect(tip.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("is seen from above, as the whole Plaza is", () => {
    // Its upper facets face you more than its lower ones, so they cover
    // more of the screen, at every turn.
    const area = (pts: number[][]) =>
      Math.abs(
        pts.reduce((s, p, k) => {
          const q = pts[(k + 1) % pts.length];
          return s + p[0] * q[1] - q[0] * p[1];
        }, 0),
      ) / 2;
    for (const spin of turns) {
      const faces = gemFaces(spin);
      const upper = faces
          .filter((f) => upperFace(f.i))
          .reduce((s, f) => s + area(f.pts), 0),
        lower = faces
          .filter((f) => !upperFace(f.i))
          .reduce((s, f) => s + area(f.pts), 0);
      expect(upper / lower, `turn ${spin}`).toBeGreaterThan(1);
    }
  });

  it("moves its highlight across the facets as it turns", () => {
    const brightest = (spin: number) =>
      gemFaces(spin).reduce((a, b) => (b.shine > a.shine ? b : a)).i;
    expect(new Set(turns.map(brightest)).size).toBeGreaterThanOrEqual(4);
  });
});

describe("the fountain's water", () => {
  it("holds still for Reduce motion", () => {
    expect(fountainTime(1, true)).toBe(fountainTime(99, true));
    expect(fountainTime(5, false)).toBe(5);
  });

  it("raises its jet on two beats that never repeat in a minute", () => {
    const h = Array.from({ length: 600 }, (_, i) => jetHeight(i / 10));
    expect(Math.min(...h)).toBeGreaterThan(30);
    expect(Math.max(...h)).toBeLessThan(60);
    // No exact repeat of the opening second within the minute.
    const first = h.slice(0, 10).join();
    for (let s = 1; s < 590; s++)
      expect(
        h
          .slice(s, s + 10)
          .map(String)
          .join(),
      ).not.toBe(first);
  });
});

/*
 * The water's surface is one piece (owner, 21 Dec: "phần nước sao có mảng
 * màu trắng chia đôi vậy"): the foam flecks where the falls land, filled
 * as one path the canvas joined with lines, made a pale half-disc across
 * each bowl, and a pale sheet between the lips and the landings added a
 * crescent. Only small fills (coins, flecks, the gem's facets) may be laid
 * over the water; the falls are strokes.
 */
describe("the fountain's water surface", () => {
  /** A 2D context that notes each fill's colour and its widest piece (a
   * subpath: a moveTo and what follows it; as on a canvas, an ellipse or
   * arc with no moveTo before it joins the subpath it follows) over the
   * basin's
   * water: reaching below the fountain's centre (the gem's glow is far
   * above). */
  function recorder() {
    const fills: { style: string; wide: number }[] = [];
    let pieces: { xs: number[]; y: number }[] = [];
    const piece = (y: number, ...xs: number[]) => pieces.push({ xs, y });
    const on = (x: number, y: number) => {
      const last = pieces[pieces.length - 1];
      if (!last) return piece(y, x);
      last.xs.push(x);
      last.y = Math.max(last.y, y);
    };
    const ctx: Record<string, unknown> = {
      beginPath: () => (pieces = []),
      moveTo: (x: number, y: number) => piece(y, x),
      lineTo: (x: number, y: number) => on(x, y),
      quadraticCurveTo: (_: number, __: number, x: number, y: number) =>
        on(x, y),
      ellipse: (x: number, y: number, rx: number) => {
        on(x - rx, y);
        on(x + rx, y);
      },
      arc: (x: number, y: number, r: number) => {
        on(x - r, y);
        on(x + r, y);
      },
      fill: () =>
        fills.push({
          style: String(ctx.fillStyle),
          wide: Math.max(
            0,
            ...pieces
              .filter((p) => p.y > 0)
              .map((p) => Math.max(...p.xs) - Math.min(...p.xs)),
          ),
        }),
    };
    const g = new Proxy(ctx, {
      get: (t, k) => (k in t ? t[k as string] : () => ({ addColorStop() {} })),
      set: (t, k, v) => ((t[k as string] = v), true),
    });
    return { g: g as unknown as CanvasRenderingContext2D, fills };
  }

  it("lays no wide pale fill over the basin", () => {
    for (const time of [0, 1.3, 7.9]) {
      const { g, fills } = recorder();
      drawFountainLive(
        g,
        0,
        0,
        { rx: 126, ry: 80, wall: 24 },
        time,
        { low: true, reduced: false, glints: true },
        // Its standing water is painted pictures and coins, no such fill.
        { draw() {}, bowl() {}, release() {} },
        () => {},
      );
      expect(fills.length).toBeGreaterThan(0);
      const wide = fills.filter((f) => f.wide > 40);
      expect(wide, JSON.stringify(wide)).toEqual([]);
    }
  });
});
