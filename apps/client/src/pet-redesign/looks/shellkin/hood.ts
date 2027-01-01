import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { fill, stroke } from "../../kit";

/**
 * What goes all round Shellkin's head and leaves its face free: a hood, a
 * diver's helmet. In profile it is open before the eye.
 */
type Facing = "front" | "front3q" | "side";
interface Hood {
  outer: string;
  /** The edge of the opening its face looks out of. */
  edge: string;
}
const oval = (x: number, y: number, rx: number, ry: number) =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
export const HOOD: Record<Facing, Hood> = {
  front: {
    outer:
      "M50 47.6C64 47.6 71.6 56 71.6 67C71.6 78.8 62.8 86.6 50 86.6C37.2 86.6 28.4 78.8 28.4 67C28.4 56 36 47.6 50 47.6Z",
    edge: oval(50, 66.4, 18.4, 15),
  },
  front3q: {
    outer:
      "M36 48.4C50 48.4 57.2 56.6 57.2 67.4C57.2 79 48.6 87 36 87C22.4 87 12.8 79 12.8 67.4C12.8 56.6 21.4 48.4 36 48.4Z",
    edge: oval(31.2, 67, 16.6, 14.8),
  },
  side: {
    outer:
      "M9.4 42.4C12.4 40.4 16.6 39.6 21.4 39.8C31.4 40.2 37 47.8 36.8 57.4C36.6 67.4 30 74.4 20.4 74.2L16.4 73C21 69.4 26.8 64.6 26.4 58C25.8 49.4 19 43.6 9.4 42.4Z",
    edge: "M9.4 42.4C19 43.6 25.8 49.4 26.4 58C26.8 64.6 21 69.4 16.4 73",
  },
};
export const isFacing = (view: BodyView): view is Facing => view in HOOD;
/** The hood in `paint`, `inner` cut to it, its opening trimmed with `trim`. */
export function hood(
  p: BodyPaint,
  view: BodyView,
  paint: string,
  inner: string,
  trim: string,
  w = 3,
) {
  if (!isFacing(view)) return "";
  const { outer, edge } = HOOD[view];
  const d = view === "side" ? outer : outer + edge;
  const clip = p.id(`hood-${view}`);
  return (
    `<clipPath id="${clip}"><path clip-rule="evenodd" d="${d}"/></clipPath>` +
    `<path fill-rule="evenodd" d="${d}" fill="${paint}"/>` +
    `<g clip-path="url(#${clip})">${inner}</g>` +
    stroke(outer, p.line, 2) +
    stroke(edge, p.line, w + 2) +
    stroke(edge, trim, w)
  );
}
/** The dark inside it, behind the head: seen past a cheek as it turns. */
export const hoodInside = (view: BodyView, color: string) =>
  isFacing(view) && view !== "side" ? fill(HOOD[view].outer, color) : "";
/** The shade of what it covers, down its right side. */
export const hoodShade = (view: BodyView, color: string) =>
  fill(
    view === "side"
      ? "M30 40C32 54 30 66 18 76H42V40Z"
      : view === "front"
        ? "M62 46C68 58 68 74 54 88H76V46Z"
        : "M48 47C54 58 54 74 40 88H62V47Z",
    color,
    0.4,
  );
