import { wearerKey } from "../fx-wearer";
import type { Frame } from "../legend-shapes";
import type { FxContext } from "../skin-fx";
import { ALMA_MEXICANA } from "./alma-mexicana";
import { ARIRANG } from "./arirang";
import { HON_VIET } from "./hon-viet";
import { HUA_YUN } from "./hua-yun";
import type { LegendMoments, Moment } from "./moment";
import { NOVA_VANGUARD } from "./nova-vanguard";
import { SKY_PIRATES } from "./sky-pirates";
import { STARS_STRIPES } from "./stars-stripes";
import { SUN_DYNASTY } from "./sun-dynasty";
import { WA_NO_KOKORO } from "./wa-no-kokoro";

/** The landing and the victory each Legendary collection brings its skins. */
const LEGEND_MOMENTS: Record<string, LegendMoments> = {
  "nova-vanguard": NOVA_VANGUARD,
  "sky-pirates": SKY_PIRATES,
  "hon-viet": HON_VIET,
  "stars-stripes": STARS_STRIPES,
  "sun-dynasty": SUN_DYNASTY,
  "wa-no-kokoro": WA_NO_KOKORO,
  arirang: ARIRANG,
  "hua-yun": HUA_YUN,
  "alma-mexicana": ALMA_MEXICANA,
};
/** A skin's (`voltkit-arirang`), or none if it is no Legendary. */
export const legendMoments = (skin: string): LegendMoments | undefined =>
  LEGEND_MOMENTS[skin.slice(skin.indexOf("-") + 1)];

/** What each fighter began, and when (ms), by its wearer. */
type Playing = {
  of: LegendMoments;
  arrive?: number;
  land?: number;
  win?: number;
};
const playing = new WeakMap<object, Playing>();

/** Begins the landing or the victory this frame starts, if it starts one. */
export function beginMoment(
  ctx: FxContext,
  of: LegendMoments,
  ground: number,
  sig: { c: number; h: number },
) {
  if (!ctx.greeting && !ctx.celebrating) return;
  let p = playing.get(wearerKey(ctx));
  if (p?.of !== of) playing.set(wearerKey(ctx), (p = { of }));
  // The entrance and the victory are scenes (own-scene.ts); the landing at
  // the feet stands in for the entrance where that is out.
  const slot = !ctx.greeting
    ? "win"
    : of.arrive && !ctx.sceneOut
      ? "arrive"
      : "land";
  if (slot === "win" && ctx.sceneOut) return;
  p[slot] = ctx.now;
  of[slot]?.burst?.(ctx, ground, sig);
}

/** Draws what is under way, over the frames that follow. */
export function drawMoments(f: Frame, of: LegendMoments) {
  const p = playing.get(wearerKey(f.ctx));
  if (p?.of !== of) return;
  for (const slot of ["arrive", "land", "win"] as const) {
    const began = p[slot];
    if (began === undefined) continue;
    const moment: Moment | undefined = of[slot],
      k = moment ? (f.ctx.now - began) / moment.ms : 2;
    if (k >= 0 && k <= 1) moment?.draw?.(f, k);
    else p[slot] = undefined;
  }
}
