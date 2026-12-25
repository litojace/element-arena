import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

type Point = readonly [x: number, y: number];
type Pen = Pick<Kit, "path" | "circle" | "line" | "ink">;
const STUD = "#f3c15a";
/** Plain leather, for a costume that names no cloth of its own for it. */
const LEATHER = "#b0703c";
/** Round the pole, seen from behind: it swells over it, in two folds. */
const BAND =
  "M-7 -3Q-4 -3.4 -3 -4.6Q0 -6 3 -4.6Q4 -3.4 7 -3L7 3.2Q4 3 3 2Q0 0.8 -3 2Q-4 3 -7 3.2Z";

/**
 * The loop of a costume's own cloth that a pole is worn in on a back
 * (legend-details.ts `poleOnBack`), a stud on each end: at a point of the
 * pole, turned with it (degrees from straight down).
 */
export const poleLoop = (
  k: Pen,
  [x, y]: Point,
  turn: number,
  cloth = LEATHER,
  size = 1,
) =>
  `<g data-loop="1" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})${size === 1 ? "" : ` scale(${size})`}">` +
  k.path(BAND, cloth, k.ink, 1.3) +
  k.line("M-2.6 -2.4Q0 -3.6 2.6 -2.4", "#ffffff", 0.9) +
  k.circle(-5, 0.1, 1.2, STUD, k.ink, 0.5) +
  k.circle(5, 0.1, 1.2, STUD, k.ink, 0.5) +
  "</g>";
/**
 * The same for a thing with a drawing of its own (a hammer, crossed sticks):
 * only a redesigned champion's, and only from behind.
 */
export const backLoop = (
  k: Pen & Pick<Kit, "id" | "back">,
  at: Point,
  turn: number,
  size?: number,
) => (k.back && redesignOf(k.id) ? poleLoop(k, at, turn, undefined, size) : "");
/** How far down the torso from its top a loop sits, clear of head and tail. */
const LOOP_DROP = 22;
/**
 * A pole slung across a redesigned champion's back, from its foot to its head:
 * outlined, and from behind held by a loop (the body covers it in the other
 * views).
 */
export function slungPole(
  k: Pen & Pick<Kit, "back" | "T">,
  foot: Point,
  head: Point,
  {
    color = "#7a5a3a",
    width = 2.2,
    cloth = undefined as string | undefined,
  } = {},
) {
  const run = `M${foot.join(" ")}L${head.join(" ")}`,
    pole = k.line(run, k.ink, width + 1.6) + k.line(run, color, width);
  if (!k.back) return pole;
  const y = k.T + LOOP_DROP,
    x = foot[0] + ((head[0] - foot[0]) * (y - foot[1])) / (head[1] - foot[1]),
    turn =
      (Math.atan2(head[1] - foot[1], head[0] - foot[0]) * 180) / Math.PI - 90;
  return pole + poleLoop(k, [x, y], turn, cloth);
}
