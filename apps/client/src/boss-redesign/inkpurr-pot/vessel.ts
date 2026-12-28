// The ink pot it lives in, far too small for it: round white porcelain under
// a painted night, a gold rim and a gold foot. The cat is solids.ts.
import type { Ctx } from "../kit/brush";
import { clamp, smooth, type Rgb } from "../kit/color";
import { blend } from "../kit/solid";
import { VIEWS, vec } from "../kit/view";
import { ball, flow, type Field } from "./field";
import { clayAt, goldAt } from "./glaze";
import { paintField, type Hit } from "./march";
import { cracks, sky } from "./pot-paint";
import { wetInk } from "./wet-ink";

/** A ring round the upright axis at height `y`. */
export const ring =
  (y: number, radius: number, thick: number, tall = thick): Field =>
  (px, py, pz) =>
    ball(vec(0, 0, 0), vec(thick, tall, thick))(
      Math.hypot(px, pz) - radius,
      py - y,
      0,
    );
/** Its mouth: how high, and how wide the gold round it runs. */
export const RIM = { y: 92, radius: 54 };
const well: Field = flow([
  [ball(vec(0, 48, 0), vec(90, 46, 90)), 0.1],
  [ring(84, 48, 9, 10), 16],
]);
const rimGold = ring(RIM.y, RIM.radius, 7.5),
  footGold = ring(5, 56, 7, 6);
/** What the last chapter has knocked out of its rim, in front and behind. */
const CHIPS: Field = (x, y, z) =>
  Math.min(
    ball(vec(34, 100, 48), vec(13, 13, 15))(x, y, z),
    ball(vec(-46, 101, -36), vec(14, 14, 14))(x, y, z),
    ball(vec(-57, 101, 14), vec(9, 10, 9))(x, y, z),
  );
const whole: Field = flow([
  [well, 0.1],
  [rimGold, 1],
  [footGold, 1],
]);
const chipped: Field = (x, y, z) => Math.max(whole(x, y, z), -CHIPS(x, y, z));
export const vesselIn = (phase: number) => (phase < 3 ? whole : chipped);

const CLAY_BARE: Rgb = [188, 176, 190];
export function paintVessel(ctx: Ctx, view: number, phase: number) {
  const painted = sky(),
    broken = cracks(phase);
  paintField(ctx, vesselIn(phase), VIEWS[view], (hit: Hit) => {
    const { x, y, z } = hit.p,
      out = Math.hypot(x, z);
    // Ink to the brim.
    if (out < RIM.radius - 5 && y > RIM.y - 8) return wetInk(hit);
    const turn = Math.atan2(x, z),
      seeps = broken(turn, y),
      bare = phase > 2 ? smooth(1.2, 0.2, CHIPS(x, y, z)) : 0,
      skin = well(x, y, z),
      base =
        rimGold(x, y, z) < skin || footGold(x, y, z) < skin
          ? goldAt(hit)
          : // The cat that hangs over it keeps the light off.
            clayAt(hit, painted(turn, y), smooth(62, 90, y));
    return blend(
      blend(base, CLAY_BARE, clamp(bare)),
      wetInk(hit, { gloss: 0.6 }),
      seeps,
    );
  });
}
