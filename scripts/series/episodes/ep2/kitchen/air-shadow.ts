/** The shadow of a figure in the air, laid on what is below it
 *  (ground-under.ts) and cut where the bench ends or hides it. */
import { mix } from "../../../engine/time";
import { BENCH } from "../kitchen-map";
import {
  groundUnder,
  pastTheBench,
  shadowsInAir,
  type FallenShadow,
  type GoesOver,
} from "./ground-under";
import type { Lens, Place } from "./lens";
import { onlyWhereSeen } from "./shadow-edges";
import { CM, lying, painted, type Surface } from "./surfaces";

/** A shadow from its middle to its rim, as dark as under who stands. */
export const SHADE = { core: 0.62, half: 0.42, coreTo: 0.2, halfAt: 0.62 };
const DENSE = 2;
/** From its middle to its rim each way, in cm, on the room's own sides. */
interface Halves {
  /** Along the bench: to the left, to the right. */
  x: readonly [number, number];
  /** Toward the back wall, toward the front. */
  y: readonly [number, number];
}
/** `reaches`: so much farther it goes to the picture's right, or under 0 to its
 *  left. Then its middle is on a whole pixel, where its quarters meet. */
function halvesOf(
  [wide, deep]: readonly [number, number],
  looks: Lens["looks"],
  reaches: number,
): Halves {
  if (!reaches) return { x: [wide / 2, wide / 2], y: [deep / 2, deep / 2] };
  const whole = (cm: number) => Math.round(cm * DENSE) / DENSE,
    both = (size: number, back: number, on: number) =>
      [whole(size / 2 + back), whole(size / 2 + on)] as const,
    left = Math.max(0, -reaches),
    right = Math.max(0, reaches);
  // (Toward the oven's wall, the picture's right is toward the back wall.)
  return looks === "wall"
    ? { x: both(wide, left, right), y: both(deep, 0, 0) }
    : { x: both(wide, 0, 0), y: both(deep, right, left) };
}

function onSurface(
  lens: Lens,
  { on, at, dark, wide, core }: FallenShadow,
  size: readonly [wide: number, deep: number],
  reaches = 0,
): Surface {
  const { x, y } = halvesOf(
      size.map((it) => it * wide) as [number, number],
      lens.looks,
      reaches,
    ),
    w = x[0] + x[1],
    h = y[0] + y[1],
    left = at.x - x[0] / CM,
    back = at.y - y[0] / CM;
  return {
    art: painted(w, h, DENSE, (c) => {
      onlyWhereSeen(c, lens, { on, left, back });
      c.translate(x[0], y[0]);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1),
        tone = (k: number) => `rgba(44,20,16,${k * dark})`;
      g.addColorStop(mix(0, SHADE.coreTo, core), tone(SHADE.core));
      g.addColorStop(mix(0.4, SHADE.halfAt, core), tone(SHADE.half));
      g.addColorStop(1, tone(0));
      c.fillStyle = g;
      if (!reaches) {
        c.scale(x[0], y[0]);
        c.fillRect(-1, -1, 2, 2);
        return;
      }
      // (Each quarter as long as it reaches: one shade, with no seam.)
      for (const i of [0, 1])
        for (const j of [0, 1]) {
          c.save();
          c.scale(x[i], y[j]);
          c.fillRect(i - 1, j - 1, 1, 1);
          c.restore();
        }
    }),
    corners: lying([left, left + w / CM], [back, back + h / CM], at.up + 0.002),
  };
}
/** Under what stands on the bench so near its edge that a part of its shadow
 *  would hang in the air, that part is cut off; and under one whose shadow
 *  reaches out to a side. Undefined elsewhere. */
export function shadowOfItsOwn(
  lens: Lens,
  at: Place,
  size: readonly [wide: number, deep: number],
  dark = 1,
  reaches = 0,
): Surface[] | undefined {
  // (Its sides are the room's, not the picture's: `wide` along the bench.)
  const [wide, deep] = size.map((it) => it / CM),
    seen =
      lens.looks === "wall"
        ? { across: wide, deep }
        : { across: deep, deep: wide };
  if (!reaches && pastTheBench(at, lens.looks, seen) <= 0) return undefined;
  const on = groundUnder(at) === BENCH.tall ? "bench" : "floor";
  return [onSurface(lens, { on, at, dark, wide: 1, core: 1 }, size, reaches)];
}
/** Of one whose feet are at `foot`; undefined for who stands. */
export function airShadow(
  foot: Place,
  size: readonly [wide: number, deep: number],
  /** Where the view has it, if not straight below. */
  seenAt = (_: Lens, at: Place) => at,
  goesOver?: GoesOver,
  /** What it falls on, where somebody stands under it on the other. */
  only?: FallenShadow["on"],
  /** So much farther it goes to the picture's right, in cm. */
  reaches?: number,
): ((lens: Lens) => Surface[]) | undefined {
  const falls = shadowsInAir(foot, goesOver).filter(
    ({ on }) => !only || on === only,
  );
  return falls.length || only
    ? (lens) =>
        falls.map((it) =>
          onSurface(lens, { ...it, at: seenAt(lens, it.at) }, size, reaches),
        )
    : undefined;
}
