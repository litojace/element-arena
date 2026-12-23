// The shade a boss leaves on the floor: its own shape seen from above, darkest
// where it touches, soft at its edge.
import type { Ctx } from "./brush";
import { alpha } from "./color";
import { outlineOf, type Mass } from "./mass";
import { vec, type View } from "./view";

/** A body part and the shade it leaves. */
export interface Shade {
  masses: Mass[];
  /** How dark it is in its middle, 0 to 1. */
  dark: number;
  /** How far its edge fades out past the part itself. */
  soft: number;
}
/** How far the shade falls to the light's far side, as a share of its softness. */
const ASIDE = 0.35;
const STEPS = 18;
/** Where its first step lies and how far in its last one is, by its softness. */
const OUT = 1.3,
  IN = 1.75;

const flat = ({ at, size }: Mass): Mass => ({
  at: vec(at.x, 0, at.z),
  size: vec(size.x, 0.5, size.z),
});
/** Paints each part's shade, one over the other. */
export function paintGround(
  ctx: Ctx,
  view: View,
  color: string,
  shades: Shade[],
) {
  for (const { masses, dark, soft } of shades) {
    const floor = masses.map(flat),
      // Laid over each other, the steps add up to `dark`.
      each = 1 - Math.pow(1 - dark, 1 / STEPS);
    ctx.save();
    ctx.translate(soft * ASIDE, 0);
    ctx.fillStyle = alpha(color, each);
    // The outer steps lie far apart: it thins out to nothing, with no edge.
    for (let i = 0; i < STEPS; i++) {
      const inward = Math.sqrt(i / (STEPS - 1));
      ctx.fill(outlineOf(floor, view, soft * (OUT - IN * inward)));
    }
    ctx.restore();
  }
}
