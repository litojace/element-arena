/** Voltkit's arms with the box on its head: out ahead of it, bobbing. */
import type { ArmPose } from "../../engine/arms";
import { mix } from "../../engine/time";

/** `swing` is how far its legs are apart (engine/gait.ts): its arms bob with
 *  them. `wave` lifts the near one to wave, and `down` lays both in its lap, each
 *  0 to 1, with `waved` the wave's own -1 to 1; `ahead` is 1 when it faces the picture's right. */
export function balancing(
  swing: number,
  ahead: 1 | -1,
  { wave = 0, waved = 0, down = 0 } = {},
): ArmPose[] {
  const bob = 0.08 * swing,
    waving = 1.25 + 0.3 * waved;
  const far = mix(1.5 + bob, 0.95, down),
    near = mix(mix(1.2 - bob, waving, wave), 0.5, down);
  return [
    { arm: "armL", elbow: ahead, paw: { turn: ahead * far } },
    {
      arm: "armR",
      elbow: ahead,
      paw: { turn: ahead * near, out: mix(0.96, 0.9, Math.max(wave, down)) },
    },
  ];
}
/** The same, seen from the front as it turns round: one out to each side. */
export const balancingToUs = (): ArmPose[] => {
  const out = 1.24;
  return [
    { arm: "armL", elbow: 1, paw: { turn: -out } },
    { arm: "armR", elbow: -1, paw: { turn: out } },
  ];
};
