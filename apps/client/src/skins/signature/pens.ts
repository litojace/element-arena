import { above, TAU, type G, type Pt } from "./shapes";

/**
 * Pens that change everything drawn with them, so a drawing needn't know it
 * is on its way out: one hides what is under the floor, one lets it fade.
 * They answer the calls the drawings make; any other call throws.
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
export function aboveFloor(g: G, floor: number): G {
  const under = (pts: Pt[]) => pts.some((p) => p.y > floor),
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
        const seen = under(pts) ? above(pts, floor) : pts;
        if (seen.length > 2) g.fillPoints(seen, true);
        return pen;
      },
      strokePoints: (pts: Pt[], close = false, end = close) => {
        const seen = !under(pts)
          ? pts
          : close
            ? above(pts, floor)
            : pts.filter((p) => p.y <= floor);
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
        if (y + h / 2 <= floor) {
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

/** The calls that draw with the tones already set, for a pen to pass on. */
const SHAPES = [
  "beginPath",
  "moveTo",
  "lineTo",
  "arc",
  "closePath",
  "fillPath",
  "strokePath",
  "fillPoints",
  "strokePoints",
  "fillEllipse",
  "strokeEllipse",
  "fillCircle",
  "strokeCircle",
  "fillTriangle",
  "strokeTriangle",
  "fillRect",
  "lineBetween",
] as const satisfies readonly (keyof G)[];
type Draw = (...args: unknown[]) => unknown;

/** Draws everything `share` (0 to 1) as strongly. */
export function faded(g: G, share: number): G {
  if (share >= 1) return g;
  const to = g as unknown as Record<string, Draw>,
    pen: Record<string, Draw> = {
      fillStyle: (tone, alpha = 1) => {
        g.fillStyle(tone as number, (alpha as number) * share);
        return pen;
      },
      lineStyle: (wide, tone, alpha = 1) => {
        g.lineStyle(wide as number, tone as number, (alpha as number) * share);
        return pen;
      },
    };
  for (const shape of SHAPES)
    pen[shape] = (...args) => {
      to[shape](...args);
      return pen;
    };
  return pen as unknown as G;
}
