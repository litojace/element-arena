// Its pearl skin, mottled like nacre, rosy and blue where it turns away.
import type { Ctx } from "../kit/brush";
import { rgb, smooth, type Rgb } from "../kit/color";
import { rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import type { Vec, View } from "../kit/view";
import type { Field } from "../solids/field";
import { finished, lightIn, type Lit } from "../solids/light";
import { paintField, type Hit } from "../solids/march";
import { ASH, BLUSH, PEARL, SKIN_ROSE, SKIN_SKY } from "./palette";

const [PEARL_AT, ASH_AT] = [PEARL, ASH].map(tones);
const SPOTS = 0.13;
export interface SkinLook {
  dim?: boolean;
  /** How wet it is at a point: 0 matte, 1 a hard glint. */
  wet?: (p: Vec) => number;
  /** Rosy places, and how wide. */
  rosy?: Vec[];
  shows?: (hit: Hit) => number;
  /** What else keeps light off it. */
  around?: Field;
}
const ROSY_WIDE = 16;

function pearl(
  hit: Hit,
  lit: Lit,
  { dim, wet = () => 1, rosy = [] }: SkinLook,
) {
  const { p, seen } = hit,
    tone = dim ? ASH_AT : PEARL_AT,
    spots = rough({ x: p.x * SPOTS, y: p.y * SPOTS, z: p.z * SPOTS }),
    base = finished(tone, lit, {
      soft: dim ? 0.12 : 0.45,
      hard: (dim ? 0.2 : 0.85) * wet(p),
      rim: dim
        ? undefined
        : blend(rgb(SKIN_SKY), rgb(SKIN_ROSE), smooth(-0.5, 0.5, seen.x)),
      back: 0.55,
    });
  let c: Rgb = blend(
    base,
    tone(lit.light - 0.18),
    smooth(0.56, 0.7, spots) * 0.45,
  );
  if (!dim)
    for (const at of rosy)
      c = blend(
        c,
        rgb(BLUSH),
        0.78 *
          smooth(
            ROSY_WIDE,
            3,
            Math.hypot(p.x - at.x, (p.y - at.y) * 1.5, p.z - at.z),
          ),
      );
  return c;
}
/** A soft solid of its skin as a view shows it. */
export function paintSkin(
  ctx: Ctx,
  field: Field,
  view: View,
  look: SkinLook = {},
) {
  const lit = lightIn(view, look.around ?? field);
  paintField(ctx, field, view, (hit) => pearl(hit, lit(hit), look), {
    shows: look.shows,
    feel: 1.5,
  });
}
