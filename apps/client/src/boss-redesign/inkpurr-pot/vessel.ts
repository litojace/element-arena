// The ink pot it lives in, far too small for it: round white porcelain under
// a painted night, a gold rim and a gold foot. The cat is solids.ts.
import type { Ctx } from "../kit/brush";
import { clamp, smooth, type Rgb } from "../kit/color";
import { blend } from "../kit/solid";
import { VIEWS, vec } from "../kit/view";
import { ball, flow, limb, type Field } from "../solids/field";
import { clayAt, goldAt } from "./glaze";
import { paintField, type Hit } from "../solids/march";
import { facingUs } from "./seat";
import { cracks, mended, sky } from "./pot-paint";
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

/** A place round the pot, `out` from its middle. */
const round = (turn: number, out: number, y: number) =>
  vec(Math.sin(turn) * out, y, Math.cos(turn) * out);
/** Ink boiling over the rim: where, how far down it has run, how thick, and the bubble it blows. */
type Spill = [turn: number, down: number, thick: number, bubble: number];
const spill = ([turn, down, thick, bubble]: Spill): [Field, number][] => [
  [
    limb(round(turn, 56, 101), round(turn, 74, 84), thick * 1.5, thick * 1.2),
    8,
  ],
  [limb(round(turn, 74, 84), round(turn, 91, down), thick * 1.2, thick), 6],
  [ball(round(turn, 91, down), vec(thick * 1.4, thick * 1.8, thick * 1.4)), 5],
  [ball(round(turn + 0.24, 63, 103), vec(bubble, bubble, bubble)), 2],
];
/** By chapter: a first lick of it, then all round. */
const SPILLS: Record<number, Spill[]> = {
  2: [
    [0.62, 66, 4.4, 6],
    [-2.3, 64, 4.6, 6],
    [-1.05, 72, 3.8, 5],
    [2.1, 70, 4, 5],
  ],
  3: [
    [0.66, 40, 6.6, 10],
    [-0.62, 56, 5.4, 8],
    [-1.3, 34, 6.4, 11],
    [1.42, 52, 5.8, 8],
    [2.2, 38, 6.6, 10],
    [-2.1, 50, 5.6, 9],
    [2.95, 58, 5.4, 8],
  ],
};
const NO_INK: Field = () => Infinity;
const spilled = [1, 2, 3].map((phase) =>
  SPILLS[phase] ? flow(SPILLS[phase].flatMap(spill)) : NO_INK,
);
const clayIn = (phase: number) => (phase < 3 ? whole : chipped);
export const vesselIn = (phase: number): Field => {
  const clay = clayIn(phase),
    ink = spilled[phase - 1];
  return (x, y, z) => Math.min(clay(x, y, z), ink(x, y, z));
};

const CLAY_BARE: Rgb = [188, 176, 190],
  /** The light in its cracks: its own ink's violet, and no warning's color. */
  LIT: Rgb = [206, 160, 255],
  LIT_GLAZE: Rgb = [150, 104, 236];
/** `gilded`: its night sky in gold leaf, and gold where it was once mended. */
export function paintVessel(
  ctx: Ctx,
  view: number,
  phase: number,
  gilded = false,
) {
  const painted = sky(),
    seamed = gilded ? mended() : undefined,
    broken = cracks(phase),
    clay = clayIn(phase),
    ink = spilled[phase - 1];
  paintField(ctx, vesselIn(phase), VIEWS[view], (hit: Hit) => {
    const { x, y, z } = hit.p,
      out = Math.hypot(x, z);
    // Ink to the brim, and over it.
    if (out < RIM.radius - 5 && y > RIM.y - 8) return wetInk(hit);
    if (ink(x, y, z) < clay(x, y, z)) return wetInk(hit);
    const turn = Math.atan2(x, z),
      bare = phase > 2 ? smooth(1.2, 0.2, CHIPS(x, y, z)) : 0,
      skin = well(x, y, z);
    let c: Rgb;
    if (rimGold(x, y, z) < skin || footGold(x, y, z) < skin) c = goldAt(hit);
    else {
      const cover = painted(turn, y);
      // The cat that hangs over it keeps the light off.
      c = clayAt(hit, seamed ? 0 : cover, smooth(62, 90, y));
      if (seamed) c = blend(c, goldAt(hit), Math.max(cover, seamed(turn, y)));
    }
    c = blend(c, CLAY_BARE, clamp(bare));
    c = blend(c, LIT_GLAZE, broken.halo(turn, y) * 0.45);
    c = blend(c, wetInk(hit, { gloss: 0.6 }), broken.dark(turn, y));
    return blend(c, LIT, broken.light(turn, y) * smooth(96, 78, y) * 0.92);
  });
}
/** The pot without its open mouth: only the near half of its rim, and what is below. */
export function paintFront(...of: Parameters<typeof paintVessel>) {
  paintVessel(...of);
  const [ctx, view] = of,
    lip = new Path2D(),
    inner = RIM.radius - 5;
  for (let a = 0; a <= 24; a++) {
    // The lip's near half, from our left to our right.
    const { x, y, z } = facingUs(
        view,
        -Math.cos((a / 24) * Math.PI) * inner,
        RIM.y + 5,
        Math.sin((a / 24) * Math.PI) * inner,
      ),
      at = VIEWS[view].at(vec(x, y, z));
    lip.lineTo(at.x, at.y);
  }
  lip.lineTo(inner, -400);
  lip.lineTo(-inner, -400);
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fill(lip);
  ctx.restore();
}
