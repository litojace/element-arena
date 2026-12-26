// What the Flame Ring leaves on the terrace: where its candles stood, the
// floor is singed here and there, and is clean again soon after.
import { EMBERWING as E } from "../../../../../packages/shared/src/raid";
import { SINGED_STONE } from "../../floor-marks/looks/fire";
import { viewOf } from "../../floor-marks/mark";
import { hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Thing } from "../kit/vanished";
import { BURN_LIFE } from "./burn";

/** How long a spot is seen, and when it starts to fade (s): over before what
 * is gone stops being drawn. */
const LASTS = 0.8 * BURN_LIFE,
  HOLDS = 0.35;
/** Spots lie on rings this far apart, and along each about this far (px). */
const SPOTS = { out: 78, along: 150, low: 2 };
/** Half how wide one is, at least and at most (px). */
const WIDE = [24, 40];

export interface Spot {
  x: number;
  y: number;
  r: number;
  /** How long ago the ring let go of it (s). */
  age: number;
  seed: number;
}
/** The spots a ring of `radius` has left, `since` it has run its way (s). */
export function singedBy(
  { x, y, radius }: Pick<Thing, "x" | "y" | "radius">,
  since: number,
  low: boolean,
): Spot[] {
  const behind = radius - E.ring.width,
    first = Math.max(1, Math.ceil((behind - LASTS * E.ring.speed) / SPOTS.out)),
    last = Math.floor(behind / SPOTS.out);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => {
    const nth = first + i,
      count = Math.round(
        (nth * SPOTS.out * TAU) / SPOTS.along / (low ? SPOTS.low : 1),
      );
    return Array.from({ length: count }, (_, j) => {
      const seed = nth * 31 + j,
        out = nth * SPOTS.out - 30 * hash(seed),
        a = ((j + 0.8 * hash(seed + 2)) / count) * TAU;
      return {
        x: x + Math.cos(a) * out,
        y: y + Math.sin(a) * out,
        r: WIDE[0] + (WIDE[1] - WIDE[0]) * hash(seed + 4),
        age: since + (behind - out) / E.ring.speed,
        seed,
      };
    });
  })
    .flat()
    .filter(({ age }) => age < LASTS);
}

/** Draws them under everybody, each fading from the moment it is left. */
export function drawSinged(
  stage: Stage,
  ring: Pick<Thing, "x" | "y" | "radius">,
  since: number,
) {
  for (const { x, y, r, age, seed } of singedBy(ring, since, stage.low))
    if (stage.sees(x, y, r))
      SINGED_STONE.paint(
        stage.marks,
        viewOf(
          { look: SINGED_STONE, x, y, r },
          {
            seed,
            age,
            life: LASTS,
            alpha:
              smooth(age / 0.08) *
              (1 - smooth((age - HOLDS) / (LASTS - HOLDS))) *
              stage.show,
            plain: stage.low || stage.calm,
          },
        ),
      );
}
