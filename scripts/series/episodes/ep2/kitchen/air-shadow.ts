/** The shadow of a figure in the air, laid on what is below it
 *  (ground-under.ts) and cut where the bench ends or hides it. */
import { mix } from "../../../engine/time";
import {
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
      onlyWhereSeen(c, lens, { on, left, back });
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
  /** Where the view has it, if not straight below. */
  seenAt = (_: Lens, at: Place) => at,
  goesOver?: GoesOver,
  /** What it falls on, where somebody stands under it on the other. */
  only?: FallenShadow["on"],
): ((lens: Lens) => Surface[]) | undefined {
  const falls = shadowsInAir(foot, goesOver).filter(
    ({ on }) => !only || on === only,
  );
  return falls.length || only
    ? (lens) =>
        falls.map((it) =>
          onSurface(lens, { ...it, at: seenAt(lens, it.at) }, size),
        )
    : undefined;
}
