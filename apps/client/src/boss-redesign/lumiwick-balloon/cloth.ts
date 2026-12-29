// Its envelope: gores of red and cream paper sewn together, a red skirt with a
// gold edge over the hoop, and the fire's light coming up through its foot.
import { line, through, type Ctx } from "../kit/brush";
import { clamp, smooth, type Rgb } from "../kit/color";
import { rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { ball, type Field } from "../own-kit/field";
import { added, litIn, metal, type Lit } from "../own-kit/light";
import { paintField, type Hit } from "../own-kit/march";
import { vec } from "../kit/view";
import { BRASS, CREAM_TONES, GLOW, LINE, RED_TONES } from "./palette";
import {
  FACE_HALF,
  FOOT,
  GORES,
  HOOP,
  SKINS,
  VIEWS,
  angleOf,
  balloonIn,
  goreAt,
  ridgeAt,
  type Fill,
} from "./shape";

/** How far the fire's light carries up its paper, and how strong it is. */
const FIRES: Record<Fill, { carries: number; strong: number; dull: number }> = {
  full: { carries: 58, strong: 1, dull: 0 },
  slack: { carries: 24, strong: 0.55, dull: 0.16 },
};
/** Cream paper warms toward its edge, so it reads round on a dark floor. */
const WARM: Rgb = [226, 134, 66];
const shades = { red: tones(RED_TONES), cream: tones(CREAM_TONES) };
/** The paper's color at a point, before its seams. */
function paperAt(ramp: (light: number) => Rgb, hit: Hit, lit: Lit, fill: Fill) {
  const { x, y, z } = hit.p,
    fire = FIRES[fill],
    crease = rough({ x: x * 0.06, y: y * 0.09, z: z * 0.06 }, 3) - 0.5,
    grain = rough({ x: x * 0.4, y: y * 0.12, z: z * 0.4 }, 5) - 0.5,
    through = Math.exp(-(y - FOOT) / fire.carries) * fire.strong;
  return added(
    ramp(
      0.04 +
        lit.light * 0.86 +
        through * 0.26 +
        crease * 0.16 +
        grain * 0.06 -
        fire.dull,
    ),
    [...GLOW],
    through * (0.12 + 0.34 * clamp(hit.seen.z)),
  );
}
/** Which gores are cream: its face's panel, and every other one round it. */
const isCream = (gore: number) => Math.abs(gore) < 2 || gore % 2 !== 0;
/** The skirt's edge hangs in scallops, one to a gore. */
const skirtTo = (off: number) => FOOT + 21 - 6 * Math.cos(off * Math.PI);
/** Units along the paper to the seam beside a point; none run over its face. */
export function toSeam(turn: number, off: number, r: number) {
  const wide = (Math.PI * 2 * r) / GORES,
    inPanel = Math.abs(turn) < FACE_HALF - 0.5;
  return inPanel ? Infinity : (0.5 - Math.abs(off)) * wide;
}
export function paintCloth(ctx: Ctx, view: number, fill: Fill) {
  const skin = balloonIn(fill),
    litBy = litIn(VIEWS[view]);
  paintField(ctx, skin, VIEWS[view], (hit) => {
    const lit = litBy(hit, skin),
      { y } = hit.p,
      { turn, gore, off } = goreAt(angleOf(fill, hit.p)),
      round = smooth(0.8, 0.15, hit.seen.z),
      of = (which: number) =>
        isCream(which)
          ? blend(paperAt(shades.cream, hit, lit, fill), WARM, round * 0.42)
          : paperAt(shades.red, hit, lit, fill),
      next = gore + (Math.sign(off) || 1),
      seam = toSeam(turn, off, ridgeAt(fill, y)),
      edge = y - skirtTo(off);
    let c = of(gore);
    if (isCream(next) !== isCream(gore))
      c = blend(c, of(next), smooth(0.47, 0.53, Math.abs(off)));
    // A sewn seam: a dark valley with a lit cord along it.
    c = blend(c, [122, 36, 20], smooth(3.4, 0.6, seam) * 0.5);
    c = added(c, [255, 226, 160], smooth(1.2, 0.3, seam) * 0.35 * lit.light);
    c = blend(c, paperAt(shades.red, hit, lit, fill), smooth(0.6, -0.6, edge));
    // The gold edge printed along the skirt.
    const gold = smooth(3, 2, Math.abs(edge));
    return blend(c, [255, 203, 74], gold * (0.6 + 0.35 * lit.light));
  });
}

const ROUND = ball(vec(0, 0, 0), vec(HOOP.thick, HOOP.tall, HOOP.thick));
/** Its near side dips, for we see it a little from above. */
const hoopIn =
  (view: number): Field =>
  (x, y, z) =>
    ROUND(
      Math.hypot(x, z) - HOOP.r,
      y - HOOP.y + HOOP.dips * (VIEWS[view].turn({ x, y, z }).z / HOOP.r),
      0,
    ) * 0.9;
export function paintHoop(ctx: Ctx, view: number) {
  const { turn } = VIEWS[view],
    litBy = litIn(VIEWS[view]),
    hoop = hoopIn(view);
  paintField(
    ctx,
    hoop,
    VIEWS[view],
    (hit) => metal(BRASS, hit, litBy(hit, hoop)),
    { shows: ({ p }) => smooth(-3, 1, turn(p).z) },
  );
  // A line where the paper is gathered into it.
  const brim = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI;
    return {
      x: Math.cos(a) * (HOOP.r + HOOP.thick * 0.3),
      y: -HOOP.y - HOOP.tall * 0.98 + HOOP.dips * Math.sin(a),
    };
  });
  line(ctx, through(brim), LINE, 2.6);
}
/** How high its top is, for the cap that sits on it. */
export const topOf = (fill: Fill) => ({
  x: SKINS[fill].leans,
  y: SKINS[fill].top,
});
