/** The spoon in the ceiling: it sticks there from shot 38 on, straight over
 *  where it will land, and leaves a hole for good when it comes out in 42. */
import { ease, jolt } from "../../../engine/time";
import type { Ready } from "../clips/clip";
import { ROOM, SPOON_LANDS } from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";

/** Where its handle goes in. */
export const STUCK: Place = { ...SPOON_LANDS, up: ROOM.tall - 0.13 };
/** Bowl down, a little aside. */
export const HANGS = 166;
/** The first shot of it out again, and the one that shows the street. */
const COMES_OUT = 42,
  OUTSIDE = 43.5;
/** In 41, after the line, it slips a finger's width: cm. */
export const SLIPS = { at: 2.1, by: 2.2 } as const;

/** A little of the lamps' light reaches it, up there. */
export const warmLight = (power = 0.9): InRoom => ({
  ...{ at: STUCK, shadow: [0, 0], surfaces: () => [] },
  lights: [
    {
      at: { ...STUCK, x: STUCK.x + 0.6, up: STUCK.up - 0.5 },
      ...{ color: [1, 0.8, 0.55], reach: 1.5, power },
    },
  ],
});
/** What is seen of it in every other shot that shows that beam. */
export function leftInBeam(
  shot: number,
  t: number,
  { stuck, hole }: Pick<Ready, "stuck" | "hole">,
): InRoom[] {
  if (shot < 39 || shot === COMES_OUT || shot === OUTSIDE) return [];
  if (shot > COMES_OUT) return [hole(STUCK)];
  const trembles = shot === 39 ? 5 * jolt(t + 0.05, 0, 46, 1.6) : 0,
    slips = shot === 41 ? ease(t, SLIPS.at, SLIPS.at + 0.06) : 0,
    quivers = shot === 41 ? 5 * jolt(t, SLIPS.at, 34, 5) : 0;
  return [
    stuck(STUCK, HANGS + trembles + quivers + 3 * slips, SLIPS.by * slips),
    warmLight(0.7),
  ];
}
