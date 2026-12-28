/** Voltkit's arms with the box on its head: out ahead of it, bobbing. */
import type { ArmPose } from "../../engine/arms";
import { mix } from "../../engine/time";

/** `wave` lifts the near one to wave, and `down` lays both in its lap, each
 *  0 to 1; `ahead` is 1 when it faces the picture's right. */
export function balancing(
  t: number,
  ahead: 1 | -1,
  { wave = 0, down = 0 } = {},
): ArmPose[] {
  const bob = 0.07 * Math.sin(t * 9),
    waving = 1.25 + 0.3 * Math.sin(t * 13);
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
export const balancingToUs = (t: number): ArmPose[] => {
  const out = 1.2 + 0.07 * Math.sin(t * 9);
  return [
    { arm: "armL", elbow: 1, paw: { turn: -out } },
    { arm: "armR", elbow: -1, paw: { turn: out } },
  ];
};
