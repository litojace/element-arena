/** How one ear seen from the side folds about its own root: the root stays on
 *  the skull, the ear bends just over it, and the rest lies back, a little
 *  shorter and narrower as it turns from us. */
import { ease } from "./time";
import { STEPS, type Point } from "./path-points";

/** Of its length, from the root, that bends. */
const BENDS = 0.45;
/** So much of its width and its length turns away with each radian. */
const TURNS_AWAY = { wide: 0.26, long: 0.2 } as const;

/** Up its front edge, over its tip, and down its back edge. */
const CURVES = 3;
/** The root of an ear that stands: from its first point, at the skull in
 *  front, to where its back edge comes down; and its way up to the tip. */
function standsOn(edge: readonly Point[]) {
  const front = edge[0],
    tip = edge.reduce((top, p) => (p.y < top.y ? p : top)),
    // Three curves up and over; the steps after them close it in the head.
    back = edge[CURVES * STEPS],
    root = { x: (front.x + back.x) / 2, y: (front.y + back.y) / 2 },
    long = Math.hypot(tip.x - root.x, tip.y - root.y);
  return {
    ...{ root, long },
    up: { x: (tip.x - root.x) / long, y: (tip.y - root.y) / long },
  };
}

/** Those points of an ear with this `edge`, folded by so many radians: back,
 *  or ahead if below 0. It faces left. */
export function foldEar(
  points: readonly Point[],
  edge: readonly Point[],
  by: number,
): Point[] {
  const { root, long, up } = standsOn(edge),
    bends = long * BENDS,
    away = Math.abs(by);
  return points.map((p) => {
    const dx = p.x - root.x,
      dy = p.y - root.y,
      along = dx * up.x + dy * up.y,
      aside = dy * up.x - dx * up.y;
    if (along <= 0 || !by) return p;
    const k = Math.min(1, along / bends),
      turn = by * k,
      round = bends / by,
      over = Math.max(0, along - bends) * (1 - TURNS_AWAY.long * away),
      wide = aside * (1 - TURNS_AWAY.wide * away * ease(k, 0, 1)),
      // From the root: up along it, and toward its back.
      high =
        round * Math.sin(turn) + over * Math.cos(turn) - wide * Math.sin(turn),
      behind =
        round * (1 - Math.cos(turn)) +
        over * Math.sin(turn) +
        wide * Math.cos(turn);
    return {
      x: root.x + high * up.x - behind * up.y,
      y: root.y + high * up.y + behind * up.x,
    };
  });
}
