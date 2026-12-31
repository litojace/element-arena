/** The shadow of a figure in the air, laid on what is below it
 *  (ground-under.ts) and cut where the bench ends or hides it. */
import { mix } from "../../../engine/time";
import { BENCH } from "../kitchen-map";
import { pastTheBench, shadowsInAir, type FallenShadow } from "./ground-under";
import type { Lens, Place } from "./lens";
import { CM, lying, painted, type Surface } from "./surfaces";

/** A shadow from its middle to its rim, as dark as under who stands. */
export const SHADE = { core: 0.62, half: 0.42, coreTo: 0.2, halfAt: 0.62 };
const DENSE = 2;
/** Far past any picture's edge, in units. */
const FAR = 20;
type Rect = readonly [left: number, back: number, right: number, front: number];
/** The bench's top, seen from above. Toward the wall its back edge hides what
 *  is behind; from its end that edge is seen. */
const topSeen = ({ looks }: Lens): Rect => [
  BENCH.left,
  looks === "wall" ? BENCH.back - FAR : BENCH.back,
  BENCH.right,
  BENCH.front,
];
/** The floor its slab hides: under the edge toward us one sees in as far as
 *  the slab is off the floor. */
function hiddenFloor({ eye, looks }: Lens): Rect {
  const foot = BENCH.tall - BENCH.slab,
    seenUnder = (away: number) => (foot * away) / (eye.up - foot);
  return looks === "wall"
    ? [
        ...([BENCH.left, BENCH.back - FAR, BENCH.right] as const),
        BENCH.front - seenUnder(eye.y - BENCH.front),
      ]
    : [
        ...([BENCH.left, BENCH.back] as const),
        BENCH.right - seenUnder(eye.x - BENCH.right),
        BENCH.front,
      ];
}

function onSurface(
  lens: Lens,
  { on, at, dark, wide, core }: FallenShadow,
  size: readonly [wide: number, deep: number],
): Surface {
  const [w, h] = size.map((it) => it * wide) as [number, number],
    left = at.x - w / CM / 2,
    back = at.y - h / CM / 2;
  return {
    art: painted(w, h, DENSE, (c) => {
      const path = new Path2D(),
        [x0, y0, x1, y1] = on === "bench" ? topSeen(lens) : hiddenFloor(lens);
      path.rect(
        ...([(x0 - left) * CM, (y0 - back) * CM] as const),
        ...([(x1 - x0) * CM, (y1 - y0) * CM] as const),
      );
      if (on === "floor") path.rect(-w, -h, 3 * w, 3 * h);
      c.clip(path, "evenodd");
      c.scale(w / 2, h / 2);
      c.translate(1, 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1),
        tone = (k: number) => `rgba(44,20,16,${k * dark})`;
      g.addColorStop(mix(0, SHADE.coreTo, core), tone(SHADE.core));
      g.addColorStop(mix(0.4, SHADE.halfAt, core), tone(SHADE.half));
      g.addColorStop(1, tone(0));
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
    }),
    corners: lying([left, left + w / CM], [back, back + h / CM], at.up + 0.002),
  };
}
/** Under what stands on the bench so near its edge that a part of its shadow
 *  would hang in the air: that part is cut off. Undefined elsewhere. */
export function shadowAtTheEdge(
  lens: Lens,
  at: Place,
  size: readonly [wide: number, deep: number],
  dark = 1,
): Surface[] | undefined {
  // (Its sides are the room's, not the picture's: `wide` along the bench.)
  const [wide, deep] = size.map((it) => it / CM),
    seen =
      lens.looks === "wall"
        ? { across: wide, deep }
        : { across: deep, deep: wide };
  if (pastTheBench(at, lens.looks, seen) <= 0) return undefined;
  const whole = { on: "bench", at, dark, wide: 1, core: 1 } as const;
  return [onSurface(lens, whole, size)];
}
/** Of one whose feet are at `foot`; undefined for who stands. */
export function airShadow(
  foot: Place,
  size: readonly [wide: number, deep: number],
): ((lens: Lens) => Surface[]) | undefined {
  const falls = shadowsInAir(foot);
  return falls.length
    ? (lens) => falls.map((it) => onSurface(lens, it, size))
    : undefined;
}
