/** Where a shadow on the bench or on the floor ends: at the bench's own edge,
 *  and where its slab hides the floor. */
import { hullOf } from "../../../engine/hull";
import { BENCH, type Spot } from "../kitchen-map";
import type { Lens } from "./lens";
import { CM } from "./surfaces";

/** Far past any picture's edge, in units. */
const FAR = 20;
/** The bench's top, seen from above. Toward the wall its back edge hides what
 *  is behind; from its end that edge is seen. */
function topSeen({ looks }: Lens): readonly Spot[] {
  const { left, right, front } = BENCH,
    back = looks === "wall" ? BENCH.back - FAR : BENCH.back;
  return [
    ...[left, right].map((x) => ({ x, y: back })),
    ...[right, left].map((x) => ({ x, y: front })),
  ];
}
/** The floor the bench's slab hides: what is behind any part of it, for that
 *  eye, all round. (From aslant one sees in under the edge toward us.) */
export function hiddenFloor({ eye }: Lens): readonly Spot[] {
  const behind = [BENCH.tall, BENCH.tall - BENCH.slab].flatMap((up) => {
    // (An eye that is no higher sees nothing past it.)
    const times = eye.up > up ? eye.up / (eye.up - up) : FAR;
    return [BENCH.left, BENCH.right].flatMap((x) =>
      [BENCH.back, BENCH.front].map((y) => ({
        x: eye.x + (x - eye.x) * times,
        y: eye.y + (y - eye.y) * times,
      })),
    );
  });
  return hullOf(behind);
}

/** Paints only there, on a painting whose left back corner is at that spot, in
 *  cm from it. */
export function onlyWhereSeen(
  c: CanvasRenderingContext2D,
  lens: Lens,
  { on, left, back }: { on: "bench" | "floor"; left: number; back: number },
) {
  const path = new Path2D();
  for (const { x, y } of on === "bench" ? topSeen(lens) : hiddenFloor(lens))
    path.lineTo((x - left) * CM, (y - back) * CM);
  path.closePath();
  const all = FAR * 4 * CM;
  if (on === "floor") path.rect(-all, -all, 2 * all, 2 * all);
  c.clip(path, "evenodd");
}
