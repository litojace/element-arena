// His body as a view shows it, and the ears and arms that grow out of it.
import type { Ctx } from "../kit/brush";
import { smooth, type Rgb } from "../kit/color";
import { VIEWS, type Vec } from "../kit/view";
import type { InkPaw, InkSide } from "../inkpurr/skeleton";
import { flow, type Field } from "../solids/field";
import { paintField, type Hit } from "../solids/march";
import { BODY, TRUNK, armField, earField, pawAt } from "./solids";
import { vesselIn } from "./vessel";
import { INK, wetInk } from "./wet-ink";

export const paintBody = (ctx: Ctx, view: number) =>
  paintField(ctx, BODY, VIEWS[view], (hit) =>
    // His chest lies in the shade of his chin: no hard light there.
    wetInk(hit, {
      gloss: 1 - smooth(100, 106, hit.p.y) * smooth(142, 132, hit.p.y),
    }),
  );
/** What of a whole stands clear of his own skin (so the fine edge round it doesn't count). */
const risesOver =
  (whole: Field, skin = BODY) =>
  ({ p }: Hit) =>
    smooth(0.15, 2.2, skin(p.x, p.y, p.z) - whole(p.x, p.y, p.z));
/** Inside an ear the ink is thin and lets the sky through. */
function earLight({ p, n }: Hit, base: Rgb): Rgb {
  const side = Math.abs(p.x),
    up = (p.y - 190) / 44;
  if (up < -0.35 || up > 1 || n.z < 0) return base;
  const mid = 51 + up * 23,
    half = 14 * (1 - Math.max(0, up) ** 1.3),
    k =
      Math.max(0, 1 - (Math.abs(side - mid) / half) ** 4) *
      smooth(-0.35, 0.3, up),
    inner = INK(0.6 + 0.3 * up),
    thin = [inner[0] + 50, inner[1] - 4, inner[2] - 14];
  return base.map((v, i) => v + (thin[i] - v) * k * 0.85) as Rgb;
}
/** `behind` the skull it is whole; before it, it grows out of it. */
export function paintEar(
  ctx: Ctx,
  view: number,
  side: InkSide,
  behind: boolean,
) {
  const ear = earField(side),
    both = flow([
      [BODY, 0.1],
      [ear, 7],
    ]);
  paintField(
    ctx,
    behind ? ear : both,
    VIEWS[view],
    (hit) => earLight(hit, wetInk(hit, { gloss: 0.45 })),
    { shows: behind ? undefined : risesOver(both) },
  );
}

/**
 * In front of him: grown out of his chest, and only what rises over his own
 * skin. Not out of the ink that runs down his pot: a run beside a paw swelled
 * into a stump at its end.
 */
function armOver(ctx: Ctx, view: number, arm: Field, paw: Vec) {
  const both = flow([
    [TRUNK, 0.1],
    [arm, 15],
  ]);
  paintField(
    ctx,
    both,
    VIEWS[view],
    (hit) =>
      // The glint sits on the paw, not on the slope of the shoulder.
      wetInk(hit, {
        gloss: smooth(
          36,
          24,
          Math.hypot(hit.p.x - paw.x, hit.p.y - paw.y, hit.p.z - paw.z),
        ),
      }),
    { shows: risesOver(both, TRUNK) },
  );
}
export function paintArm(
  ctx: Ctx,
  view: number,
  side: InkSide,
  pose: InkPaw,
  behind: boolean,
) {
  const arm = armField(pose, side);
  if (behind) paintField(ctx, arm, VIEWS[view], (hit) => wetInk(hit));
  else armOver(ctx, view, arm, pawAt(pose, side));
}

/** His shape in one flat color: the pot, him in it, and his ears. */
export const paintShape = (ctx: Ctx, view: number, color: Rgb) =>
  paintField(
    ctx,
    flow([
      [vesselIn(1), 0.1],
      [BODY, 0.1],
      [earField("L"), 6],
      [earField("R"), 6],
    ]),
    VIEWS[view],
    () => color,
  );
