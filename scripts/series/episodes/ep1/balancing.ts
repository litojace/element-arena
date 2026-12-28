/** Voltkit's arms with the box on its head: out ahead of it, bobbing. From the
 *  side the near one stays under the band of its scarf, which would cut it. */
import { arm, both, FRONT, SIDE } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { between, type Bones } from "../../engine/skeleton";

/** From the side: the far one higher, so that both paws show. */
const OUT = {
  far: { upper: 60, fore: 102 },
  near: { upper: 26, fore: 74 },
} as const;
/** The far one up to wave, below its own chin. */
const WAVES = { upper: 60, fore: 98 } as const;
/** Both flung out as it falls. */
const FLUNG = {
  far: { upper: 78, fore: 100 },
  near: { upper: 36, fore: 70 },
} as const;
/** Both open before it, sitting: where is it? */
export const ASKS = both({ upper: 66, fore: 76 }, { upper: 34, fore: 60 });
/** How far they bob with a step, and a paw goes to and fro in a wave, in
 *  degrees. */
const BOBS = 6,
  WAVED = 18;

/** `swing` is how far its legs are apart (engine/gait.ts): its arms bob with
 *  them. `wave` lifts the far one to wave, with `waved` the wave's own -1 to
 *  1; `flung` throws both out, and `down` lays both in its lap, each 0 to 1. */
export function balancing(
  swing: number,
  { wave = 0, waved = 0, flung = 0, down = 0 } = {},
): ArmPose[] {
  const bobs = ({ upper, fore }: Bones, by: number): Bones => ({
    upper: upper + by,
    fore: fore + by,
  });
  const waving = { ...WAVES, fore: WAVES.fore + WAVED * waved },
    near = bobs(OUT.near, -BOBS * swing),
    far = between(bobs(OUT.far, BOBS * swing), waving, wave);
  return [
    arm("armL", between(between(far, FLUNG.far, flung), SIDE.farLap, down)),
    arm("armR", between(between(near, FLUNG.near, flung), SIDE.lap, down)),
  ];
}
/** The same, seen from the front as it turns round: one out to each side; and
 *  as it goes over its own head. */
export const balancingToUs = () => both(FRONT.balances);
export const flungToUs = () => both(FRONT.startled);
