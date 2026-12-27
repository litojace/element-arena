// What each twin wears: Fizz a plug's two prongs in a brass collar, Crackle an
// outlet with a shocked little face of its own. They fit.
import type { Ctx } from "../kit/brush";
import { smooth, type Rgb } from "../kit/color";
import { blend } from "../kit/solid";
import { both, type Field } from "./field";
import { added, finished, lightIn, metal, type Lit } from "./light";
import { paintField, type Hit } from "./march";
import { BRASS, GOLD, IVORY, SLOT, type Mood } from "./palette";
import {
  bellField,
  CAP_VIEWS,
  FRONT,
  UNDER,
  COLLAR,
  COLLAR_MIDDLE,
  COLLAR_TOP,
  OUTLET,
  PRONG,
  PRONGS,
  standing,
} from "./shape";

const HOLE: Rgb = [74, 34, 6],
  HOT: Rgb = [255, 236, 150],
  PALE: Rgb = [255, 250, 220];
/** Fizz's: a round collar, and two flat blades with a hole each. */
export function paintPlug(ctx: Ctx, v: number, mood: Mood, gilt: boolean) {
  const view = CAP_VIEWS.fz[v],
    all = both(COLLAR.field, PRONGS),
    lit = lightIn(view, all),
    tone = gilt ? GOLD : BRASS;
  standing(ctx, "fz");
  paintField(ctx, all, view, (hit) => {
    const { x, y } = hit.p,
      l = lit(hit);
    if (y < COLLAR_TOP + 0.6) {
      // The dark line where a blade goes in.
      const { x: px, z: pz } = hit.p,
        gap = Math.max(
          Math.abs(Math.abs(px) - PRONG.x) - PRONG.wide,
          Math.abs(pz) - 4,
        );
      return blend(
        metal(tone, hit, l),
        HOLE,
        smooth(3.4, 1.8, gap) * smooth(0.5, 0.8, hit.n.y) * 0.9,
      );
    }
    const hole = Math.hypot(Math.abs(x) - PRONG.x, y - PRONG.hole),
      // Flat, so its shine is a slanting band across it.
      band = Math.abs(((y + x * 0.7 - 196) / 13) % 4),
      flat = smooth(0.5, 0.8, Math.abs(hit.n.z)),
      c = added(
        metal(tone, hit, { ...l, light: l.light + (y - 206) * 0.008 }),
        PALE,
        smooth(1, 0.55, band) * 0.6 * flat,
      ),
      // In a storm the current has them glowing at the tips.
      hot = mood === "storm" ? added(c, HOT, smooth(204, 230, y) * 0.8) : c;
    return blend(hot, HOLE, smooth(4.4, 3.2, hole) * flat);
  });
}

/** Its collar alone, as it shows with the plug in and Fizz head down. */
export function paintCollar(ctx: Ctx, gilt: boolean) {
  const tone = gilt ? GOLD : BRASS,
    lit = lightIn(UNDER, COLLAR.field),
    // About its own middle, wherever the view from under puts it.
    to = FRONT.at(COLLAR_MIDDLE).y - UNDER.at(COLLAR_MIDDLE).y;
  standing(ctx, "fz");
  ctx.translate(0, to);
  paintField(ctx, COLLAR.field, UNDER, (hit) => metal(tone, hit, lit(hit)));
}

/**
 * The outlet's own small face, how far a point is from its two slots and its
 * round hole. The angrier, the more the slots slant in and the hole gapes.
 */
const TEMPERS: Record<Mood, { slant: number; half: number; hole: number }> = {
  calm: { slant: 0, half: 12.5, hole: 7.2 },
  cross: { slant: 0.32, half: 11.5, hole: 5.6 },
  storm: { slant: 0.6, half: 12, hole: 10 },
};
function slotAt(x: number, up: number, mood: Mood) {
  const { slant, half, hole } = TEMPERS[mood],
    [c, s] = [Math.cos(slant), Math.sin(slant)],
    out = Math.abs(x) - 17 - slant * 2,
    high = up - 7;
  return Math.min(
    Math.max(
      Math.abs(out * c - high * s) - 4.6,
      Math.abs(high * c + out * s) - half,
    ),
    Math.hypot(x, up + 21) - hole,
  );
}
const LIT_SLOT: Rgb = [120, 214, 255];
/** Its back: two screws, and the pinched plate between them. */
const SCREW = { x: 22, r: 6.2 };
function backOf(hit: Hit, lit: Lit, plain: Rgb): Rgb {
  const { p } = hit,
    up = OUTLET.up(p),
    lip = Math.hypot(p.x, up),
    screw = Math.hypot(Math.abs(p.x) - SCREW.x, up - 2),
    slit = Math.abs((Math.abs(p.x) - SCREW.x) * 0.6 + (up - 2) * 0.8),
    head = blend(metal(BRASS, hit, lit), HOLE, smooth(1.7, 0.9, slit)),
    pressed = blend(
      plain,
      [150, 132, 160],
      smooth(2.6, 1, Math.abs(lip - 38)) * 0.7,
    ),
    set = blend(
      pressed,
      [96, 78, 110],
      smooth(SCREW.r + 2.4, SCREW.r + 0.8, screw),
    );
  return blend(set, head, smooth(SCREW.r, SCREW.r - 0.8, screw));
}
/** Is a point of it behind the bell it sits on? The dome comes up into its back. */
function sunkIn(bell: Field, { p, near }: Hit) {
  for (let t = 2; t < 110; t += 3)
    if (bell(p.x + near.x * t, p.y + near.y * t, p.z + near.z * t) < 0)
      return true;
  return false;
}
export function paintOutlet(ctx: Ctx, v: number, mood: Mood, gilt: boolean) {
  const view = CAP_VIEWS.ck[v],
    bell = bellField("ck"),
    lit = lightIn(view, both(OUTLET.field, bell));
  standing(ctx, "ck");
  paintField(
    ctx,
    OUTLET.field,
    view,
    (hit) => {
      const l = lit(hit),
        up = OUTLET.up(hit.p),
        faces = OUTLET.faces(hit.n),
        front = smooth(0.7, 0.9, faces),
        c = gilt
          ? metal(GOLD, hit, l)
          : finished(IVORY, l, { soft: 0.3, rim: [140, 190, 255], back: 0.4 }),
        ring = smooth(3.4, 2.4, Math.abs(Math.hypot(hit.p.x, up) - 42)) * front,
        // A brass ring let into the porcelain; a gilded one's is porcelain.
        inlaid = blend(
          c,
          gilt ? finished(IVORY, l, { soft: 0.3 }) : metal(BRASS, hit, l),
          ring,
        ),
        slot = slotAt(hit.p.x, up, mood),
        cut = blend(
          blend(
            inlaid,
            gilt ? [140, 80, 20] : [150, 132, 150],
            smooth(3, 1.4, slot) * front * 0.8,
          ),
          mood === "storm" ? blend(SLOT, LIT_SLOT, smooth(-1, -5, slot)) : SLOT,
          smooth(0.6, -0.6, slot) * front,
        );
      return faces < 0
        ? blend(cut, backOf(hit, l, c), smooth(-0.7, -0.9, faces))
        : cut;
    },
    { shows: (hit) => (v > FACELESS && sunkIn(bell, hit) ? 0 : 1) },
  );
}
export const paintCap = { fz: paintPlug, ck: paintOutlet };
/** A cap seen from behind has no face to be angry with. */
export const FACELESS = 2;
