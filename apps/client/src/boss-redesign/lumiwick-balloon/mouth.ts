// Its mouth: a crooked smile clear of its eyes, its tongue in it; angry, one
// flat row of teeth. No boss has a pointed one (the owner, 27 Dec 2026).
import { dot, inside, line, radial, through, type Ctx } from "../kit/brush";
import { paintFlatRow } from "../kit/flat-teeth";
import type { Pt } from "../kit/view";
import { LINE } from "./palette";
import { MOUTH, onFace, ridgeAt } from "./shape";

interface Shape {
  /** Half its width. */
  w: number;
  /** The upper lip's height at u, -1 to 1 from end to end (up is over 0). */
  lip(u: number): number;
  /** How far under that the lower lip is at its middle; shut without one. */
  open?: number;
  /** How round it opens: 0.5 round, 1 a half moon. */
  round?: number;
  /** How long its row of teeth is. */
  teeth?: number;
}
const smile = (u: number, deep: number) => deep * (u * u - 0.6);
const MOUTHS = {
  smirk: {
    w: 20,
    lip: (u) => smile(u, 7) + u * 1.6,
    open: 12,
    round: 0.8,
  },
  grin: {
    w: 25,
    lip: (u) => smile(u, 8) + u,
    open: 17,
    round: 0.7,
  },
  o: { w: 10, lip: (u) => 6 * Math.sqrt(1 - u * u), open: 13, round: 0.5 },
  wavy: { w: 19, lip: (u) => Math.sin(u * 8) * 2.6 },
  flat: { w: 13, lip: (u) => -3 * u * u },
  pout: { w: 13, lip: (u) => 3 - 9 * u * u + u * 1.2 },
  snarl: {
    w: 24,
    lip: (u) => 5 - 9 * u * u + Math.sin(u * 7) * 1.2,
    open: 15,
    round: 0.55,
    teeth: 6,
  },
  roar: {
    w: 26,
    lip: (u) => 9 - 11 * u * u,
    open: 30,
    round: 0.48,
    teeth: 8,
  },
} satisfies Record<string, Shape>;
export type MouthName = keyof typeof MOUTHS;
export const MOUTH_NAMES = Object.keys(MOUTHS) as MouthName[];

const STEPS = 28;
/** Paper turned further away than this has no mouth on it: in profile, half. */
const ROUND_THE_CHEEK = 0.22;
/** In profile it sits further round to us, as its near eye does, to be read. */
const PROFILE = 2,
  FULL = ridgeAt("full", MOUTH.y),
  TO_US = 36,
  /** How much of the paper's narrowing its lower lip follows. */
  FOLLOWS = 0.7;
/** Where a point of it lies, `along` the paper from its middle. */
const onLips = (view: number, along: number) =>
  onFace(view, MOUTH.x + along - (view === PROFILE ? TO_US : 0), MOUTH.y);
export const mouthAt = (view: number): Pt => onLips(view, 0);
export function paintMouth(ctx: Ctx, view: number, name: MouthName) {
  const { w, lip, open, round = 0.6, teeth }: Shape = MOUTHS[name],
    // Each point of it lies on the paper, so its far half narrows as it turns.
    on = (u: number, down = 0): Pt => {
      const { x, y } = onLips(view, u * w),
        at = y - lip(u) + down;
      // The paper narrows under it: its lower lip follows that in.
      return {
        x: view ? x * (ridgeAt("full", -at) / FULL) ** FOLLOWS : x,
        y: at,
      };
    },
    us = Array.from(
      { length: STEPS + 1 },
      (_, i) => -1 + (2 * i) / STEPS,
    ).filter((u) => onLips(view, u * w).facing > ROUND_THE_CHEEK),
    top = us.map((u) => on(u));
  if (open) {
    const under = us.map((u) => on(u, open * Math.max(0, 1 - u * u) ** round)),
      shape = through([...top, ...under.reverse()]),
      middle = on(us[us.length >> 1], open * 0.4);
    shape.closePath();
    ctx.fillStyle = radial(ctx, middle, w, [
      [0, "#4a0b1e"],
      [1, "#8a1f38"],
    ]);
    ctx.fill(shape);
    inside(ctx, shape, () =>
      dot(
        ctx,
        middle.x,
        middle.y + open * 0.55,
        w * 0.55,
        open * 0.36,
        "#ff8f98",
      ),
    );
    if (teeth)
      inside(ctx, shape, () =>
        paintFlatRow(
          ctx,
          (u, down) => ({
            ...on(u, down * teeth),
            facing: onLips(view, u * w).facing - ROUND_THE_CHEEK,
          }),
          { tooth: "#fffdf4", seam: LINE, fine: 1 },
        ),
      );
    line(ctx, shape, LINE, 2.8);
  }
  line(ctx, through(top), LINE, open ? 3 : 3.8);
}
