import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

type Point = readonly [x: number, y: number];
type Pen = Pick<Kit, "path" | "circle" | "line" | "ink">;
const STUD = "#f3c15a";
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
  cloth: string,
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
  cloth: string,
  size?: number,
) => (k.back && redesignOf(k.id) ? poleLoop(k, at, turn, cloth, size) : "");

/**
 * Where on a redesigned back the loop sits, from the middle of its collar:
 * on the garment, clear of the wings, the arms and the tail.
 */
const HELD_AT: Point = [-11, 20];
/** Between wings that beat, or beside a tail that curls high, there is less. */
const NARROW: Partial<Record<CharacterId, Point>> = {
  halcyra: [-2, 27],
  lumoth: [-1, 26],
  mystowl: [-2, 27],
  shadopus: [-9, 17],
};
/** How far a pole runs on past its loop, to its foot. */
const PAST_LOOP = 15;
type Back = Pick<Kit, "id" | "C" | "T">;
const loopSpot = ({ id, C, T }: Back): Point => {
  const [across, down] = NARROW[id] ?? HELD_AT;
  return [C + across, T + down];
};
/** The foot of a pole that a redesigned champion wears across its back. */
export function footBehind(k: Back, [hx, hy]: Point): Point {
  const [x, y] = loopSpot(k),
    on = PAST_LOOP / Math.hypot(x - hx, y - hy);
  return [x + (x - hx) * on, y + (y - hy) * on];
}
/**
 * A pole slung across a redesigned champion's back, from its foot to its head:
 * outlined, and from behind held by a loop of the costume's cloth (the body
 * covers it in the other views).
 */
export function slungPole(
  k: Pen & Back & Pick<Kit, "back">,
  foot: Point,
  head: Point,
  {
    color = "#7a5a3a",
    width = 2.2,
    loop,
  }: { color?: string; width?: number; loop: string },
) {
  const run = `M${foot.map(short).join(" ")}L${head.map(short).join(" ")}`,
    pole = k.line(run, k.ink, width + 1.6) + k.line(run, color, width);
  if (!k.back) return pole;
  const turn =
    (Math.atan2(head[1] - foot[1], head[0] - foot[0]) * 180) / Math.PI - 90;
  return pole + poleLoop(k, loopSpot(k), turn, loop);
}
const short = (v: number) => +v.toFixed(2);
