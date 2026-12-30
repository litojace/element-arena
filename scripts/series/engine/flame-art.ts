/**
 * The fire at a tail's tip as the game draws it, in outlines that can move: the
 * same shapes, colors and pen, so that at rest it is that drawing.
 */
import type { Point } from "./arms";

/** A color, or one that goes from a point to another, by share of the way. */
export type Paint =
  | string
  | {
      from: Point;
      to: Point;
      stops: readonly { at: number; color: string }[];
    };
export interface FlameShape {
  /** Its outline: where each stroke goes, and by which points. */
  strokes: readonly {
    how: "M" | "L" | "Q" | "C" | "Z";
    by: readonly Point[];
  }[];
  fill: Paint;
  /** The pen round it, 0 for none. */
  pen: number;
  ink: string;
  alpha: number;
}
export interface FlameArt {
  shapes: readonly FlameShape[];
  /** The bottom of it, which stands still, and how tall it is from there. */
  foot: Point;
  tall: number;
}

const TAKES = { M: 2, L: 2, Q: 4, C: 6, Z: 0 } as const;
type How = keyof typeof TAKES;
/** An outline as its strokes. */
export function strokesOf(d: string): FlameShape["strokes"] {
  return [...d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)].flatMap(([, how, told]) => {
    if (!(how in TAKES)) throw new Error(`a flame's outline has a "${how}"`);
    const numbers = (told.match(/-?\d*\.?\d+/g) ?? []).map(Number),
      takes = TAKES[how as How],
      points = Array.from({ length: numbers.length / 2 }, (_, i) => ({
        x: numbers[2 * i],
        y: numbers[2 * i + 1],
      }));
    if (!takes) return [{ how: how as How, by: [] }];
    return Array.from({ length: numbers.length / takes }, (_, i) => ({
      how: how as How,
      by: points.slice((i * takes) / 2, ((i + 1) * takes) / 2),
    }));
  });
}
/** What `name` says of `it`, or of what it is in. */
const told = (it: Element, name: string) =>
  it.closest(`[${name}]`)?.getAttribute(name) ?? undefined;
const numberOf = (it: Element, name: string) =>
  Number(it.getAttribute(name) ?? NaN);
function paintOf(svg: Element, fill: string): Paint {
  const id = /^url\(#(.+)\)$/.exec(fill)?.[1];
  if (!id) return fill;
  const line = svg.querySelector(`linearGradient[id="${id}"]`);
  if (!line) throw new Error(`a flame is filled with ${fill}: not a color`);
  return {
    from: { x: numberOf(line, "x1"), y: numberOf(line, "y1") },
    to: { x: numberOf(line, "x2"), y: numberOf(line, "y2") },
    stops: [...line.querySelectorAll("stop")].map((stop) => ({
      at: numberOf(stop, "offset"),
      color: stop.getAttribute("stop-color") ?? "",
    })),
  };
}
/** Those `outlines` of a drawing, as a flame. */
export function flameFrom(
  svg: Element,
  outlines: readonly Element[],
): FlameArt {
  const shapes = outlines.map((it): FlameShape => {
    const ink = told(it, "stroke") ?? "none";
    return {
      strokes: strokesOf(it.getAttribute("d") ?? ""),
      fill: paintOf(svg, told(it, "fill") ?? "none"),
      ...{ ink, pen: ink === "none" ? 0 : Number(told(it, "stroke-width")) },
      alpha: Number(it.getAttribute("opacity") ?? 1),
    };
  });
  const points = shapes.flatMap(({ strokes }) => strokes.flatMap((s) => s.by));
  if (!points.length) throw new Error("a flame has no outline");
  const foot = points.reduce((low, it) => (it.y > low.y ? it : low)),
    top = Math.min(...points.map(({ y }) => y));
  return { shapes, foot, tall: foot.y - top };
}
/** The same seen from behind: the other way round, about the body's middle. */
export const flameMirrored = (art: FlameArt): FlameArt => {
  const over = ({ x, y }: Point) => ({ x: 200 - x, y });
  return {
    ...art,
    foot: over(art.foot),
    shapes: art.shapes.map((shape) => ({
      ...shape,
      strokes: shape.strokes.map((s) => ({ ...s, by: s.by.map(over) })),
      fill:
        typeof shape.fill === "string"
          ? shape.fill
          : {
              ...shape.fill,
              from: over(shape.fill.from),
              to: over(shape.fill.to),
            },
    })),
  };
};
