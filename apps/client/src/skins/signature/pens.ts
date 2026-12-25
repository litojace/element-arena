import { above, TAU, type G, type Pt } from "./shapes";

/**
 * Pens that change everything drawn with them, so a drawing needn't know it
 * is on its way out: one hides what is under the floor, one lets it fade.
 * Another keeps a line inside the thing it is painted on.
 * They answer the calls the signature drawings make; any other call throws.
 */
type Calls = Pick<
  G,
  | "fillStyle"
  | "lineStyle"
  | "fillPoints"
  | "strokePoints"
  | "fillEllipse"
  | "fillTriangle"
>;

/** Draws only what is above the level line at `floor` on the screen. */
export const aboveFloor = (g: G, floor: number): G => levelCut(g, floor, 1);
/** Draws only what is below the level line at `top` on the screen. */
export const belowTop = (g: G, top: number): G => levelCut(g, top, -1);

const flipped = (pts: Pt[]) => pts.map((p) => ({ x: p.x, y: -p.y }));
/** Draws one side of a level line: `way` 1 what is above it, -1 below. */
function levelCut(g: G, line: number, way: 1 | -1): G {
  const past = (p: Pt) => p.y * way > line * way,
    cut = (pts: Pt[]) =>
      way > 0 ? above(pts, line) : flipped(above(flipped(pts), -line)),
    pen: Record<keyof Calls, (...args: never[]) => unknown> = {
      fillStyle: (tone: number, alpha?: number) => {
        g.fillStyle(tone, alpha);
        return pen;
      },
      lineStyle: (wide: number, tone: number, alpha?: number) => {
        g.lineStyle(wide, tone, alpha);
        return pen;
      },
      fillPoints: (pts: Pt[]) => {
        const seen = pts.some(past) ? cut(pts) : pts;
        if (seen.length > 2) g.fillPoints(seen, true);
        return pen;
      },
      strokePoints: (pts: Pt[], close = false, end = close) => {
        const seen = !pts.some(past)
          ? pts
          : close
            ? cut(pts)
            : pts.filter((p) => !past(p));
        if (seen.length > 1) g.strokePoints(seen, close, end);
        return pen;
      },
      fillTriangle: (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        x2: number,
        y2: number,
      ) => {
        return pen.fillPoints([
          { x: x0, y: y0 },
          { x: x1, y: y1 },
          { x: x2, y: y2 },
        ] as never);
      },
      fillEllipse: (
        x: number,
        y: number,
        w: number,
        h: number,
        corners = 24,
      ) => {
        if (!past({ x, y: y + (way * h) / 2 })) {
          g.fillEllipse(x, y, w, h, corners);
          return pen;
        }
        const rim = Array.from({ length: corners }, (_, i) => ({
          x: x + (Math.cos((i / corners) * TAU) * w) / 2,
          y: y + (Math.sin((i / corners) * TAU) * h) / 2,
        }));
        return pen.fillPoints(rim as never);
      },
    };
  return pen as unknown as G;
}

/** Draws everything `share` (0 to 1) as strongly. */
export function faded(g: G, share: number): G {
  if (share >= 1) return g;
  const pen: Record<keyof Calls, (...args: never[]) => unknown> = {
    fillStyle: (tone: number, alpha = 1) => {
      g.fillStyle(tone, alpha * share);
      return pen;
    },
    lineStyle: (wide: number, tone: number, alpha = 1) => {
      g.lineStyle(wide, tone, alpha * share);
      return pen;
    },
    fillPoints: (pts: Pt[], close?: boolean, end?: boolean) => {
      g.fillPoints(pts, close, end);
      return pen;
    },
    strokePoints: (pts: Pt[], close?: boolean, end?: boolean) => {
      g.strokePoints(pts, close, end);
      return pen;
    },
    fillTriangle: (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
    ) => {
      g.fillTriangle(x0, y0, x1, y1, x2, y2);
      return pen;
    },
    fillEllipse: (
      x: number,
      y: number,
      w: number,
      h: number,
      corners?: number,
    ) => {
      g.fillEllipse(x, y, w, h, corners);
      return pen;
    },
  };
  return pen as unknown as G;
}

/**
 * Strokes that stay on what they are painted on: `hold` takes a point (on the
 * screen) and gives it back, moved to the thing's edge if it is past it. Each
 * stroke is filled as a ribbon whose own edge stops there, so its end follows
 * the outline instead of standing out over it with two square corners.
 */
export function heldOn(g: G, hold: (p: Pt) => Pt): G {
  let half = 0,
    pen: { tone: number; alpha: number } = { tone: 0, alpha: 0 };
  const held: Record<"lineStyle" | "strokePoints", (...a: never[]) => unknown> =
    {
      lineStyle: (wide: number, tone: number, alpha = 1) => {
        half = wide / 2;
        pen = { tone, alpha };
        return held;
      },
      strokePoints: (pts: Pt[]) => {
        g.fillStyle(pen.tone, pen.alpha).fillPoints(
          ribbon(pts, half).map(hold),
          true,
        );
        return held;
      },
    };
  return held as unknown as G;
}
/** The outline of a line `half` wide to each side. */
function ribbon(pts: Pt[], half: number): Pt[] {
  const side = (way: number) =>
    pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return {
        x: p.x + ((b.y - a.y) / l) * half * way,
        y: p.y - ((b.x - a.x) / l) * half * way,
      };
    });
  return [...side(1), ...side(-1).reverse()];
}
