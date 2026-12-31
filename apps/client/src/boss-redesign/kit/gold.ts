// Gold leaf in one light, for what a gilded boss wears.
import { clamp, type Paint, type Ramp } from "./color";
import { tones } from "./solid";
import type { Vec } from "./view";

/** Where it is seen from and lit: a point of any solid. */
interface Lit {
  seen: Vec;
  light: number;
}
/** Gold of these tones; `bright` lifts it on a wire, a bead or a raised lip. */
export function goldLeaf(gold: Ramp) {
  const tone = tones(gold);
  return ({ light, seen }: Lit, bright: number): Paint =>
    tone(clamp(0.2 + 0.55 * light * (0.6 + 0.4 * clamp(seen.z)) + bright));
}
