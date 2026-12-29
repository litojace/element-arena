// The brazier it carries its fire in: an iron bowl with flame-shaped windows,
// brass round its rim and foot, a heap of coals in it, and the chains it hangs
// on. The bowl is as round from every side, so one drawing serves them all.
// Everything here is painted about the middle of the rim.
import { line, type Ctx } from "../kit/brush";
import { smooth, type Rgb } from "../kit/color";
import { cell, rough } from "../kit/noise";
import { blend } from "../kit/solid";
import { DEG, vec, viewAt, type Vec } from "../kit/view";
import { ball, flow, type Field } from "../own-kit/field";
import { added, finished, litIn, metal } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { BRASS, IRON, LINE } from "./palette";
import { BOWL } from "./shape";

/** We look down into it a little. */
const VIEW = viewAt(0, 0, 15 * DEG);
const lightOn = litIn(VIEW);
const { r: R, rim: DEEP } = BOWL;
const ring =
  (y: number, radius: number, thick: number, tall: number): Field =>
  (px, py, pz) =>
    ball(vec(0, 0, 0), vec(thick, tall, thick))(
      Math.hypot(px, pz) - radius,
      py - y,
      0,
    );
const SHELL: Field = flow([
  [(x, y, z) => Math.max(ball(vec(0, 0, 0), vec(R, 38, R))(x, y, z), y), 0.1],
  [ball(vec(0, 5 - DEEP + 4, 0), vec(17, 6, 17)), 6],
  [ball(vec(0, 5 - DEEP, 0), vec(25, 4.6, 25)), 3],
]);
const RIM = ring(0, R, 4.8, 5),
  BELT = ring(-30, 36, 2.6, 3);
const COALS: Field = ball(vec(0, 0, 0), vec(R - 4, 15, R - 4));

/** Flame-shaped windows, this many round it: an even share of every turn. */
const WINDOWS = 16;
function windowAt({ x, y, z }: Vec) {
  const turn = (Math.atan2(x, z) * WINDOWS) / (Math.PI * 2),
    off = turn - Math.round(turn),
    up = (y + 18) / 12;
  // Round below, drawn to a point above.
  return Math.hypot(
    off * (up > 0 ? 3.4 + up * 2.4 : 3.4),
    up * (up < 0 ? 1.7 : 1),
  );
}
const coalAt = (p: Vec): Rgb => {
  const { gap, id } = cell({ x: p.x * 0.1, y: p.y * 0.1, z: p.z * 0.1 }),
    hot = smooth(0.36, 0.04, gap),
    lump = blend([52, 18, 22], [190, 58, 24], id);
  return added(
    blend(lump, [255, 138, 34], hot),
    [255, 226, 120],
    hot * hot * 0.8,
  );
};
/** What stands behind its fire: the coals and the far half of the rim. */
export function paintCoals(ctx: Ctx) {
  paintField(ctx, RIM, VIEW, (hit) => metal(BRASS, hit, lightOn(hit, RIM)), {
    shows: ({ p }) => smooth(6, 2, p.z),
  });
  paintField(ctx, COALS, VIEW, ({ p }) => coalAt(p));
}
/** What stands in front of it: the bowl, its belt and the near half of the rim. */
export function paintBowl(ctx: Ctx) {
  const near = { shows: ({ p }: { p: Vec }) => smooth(-6, -2, p.z) };
  paintField(
    ctx,
    SHELL,
    VIEW,
    (hit) => {
      const { p } = hit,
        lit = lightOn(hit, SHELL),
        worn = rough({ x: p.x * 0.09, y: p.y * 0.09, z: p.z * 0.09 }),
        iron = finished(
          IRON,
          { ...lit, light: lit.light + (worn - 0.5) * 0.3 },
          { soft: 0.5, rim: [255, 140, 70], back: 0.6 },
        ),
        cut = windowAt(p),
        // The far side of the cut iron, then the coals.
        sunk = blend(iron, [42, 12, 10], smooth(1.22, 1.04, cut));
      return blend(
        sunk,
        blend([255, 214, 96], [255, 118, 30], smooth(-24, -8, p.y)),
        smooth(1, 0.84, cut),
      );
    },
    // Its open top is the coals'.
    {
      shows: ({ p, n }) => Math.min(smooth(-6, -2, p.z), smooth(0.9, 0.7, n.y)),
    },
  );
  paintField(ctx, BELT, VIEW, (hit) => metal(BRASS, hit, lightOn(hit)), near);
  paintField(ctx, RIM, VIEW, (hit) => metal(BRASS, hit, lightOn(hit)), near);
}

/** Links of chain along a run of points, turned flat and on edge by turns. */
function paintLinks(ctx: Ctx, at: (t: number) => { x: number; y: number }) {
  const LINKS = 6;
  for (let i = 0; i < LINKS; i++) {
    const t = (i + 0.5) / LINKS,
      a = at(t - 0.04),
      b = at(t + 0.04),
      { x, y } = at(t),
      link = new Path2D(),
      flat = i % 2 === 0;
    link.ellipse(
      x,
      y,
      6.2,
      flat ? 3.7 : 1.4,
      Math.atan2(b.y - a.y, b.x - a.x),
      0,
      Math.PI * 2,
    );
    line(ctx, link, LINE, 6);
    line(ctx, link, flat ? "#ffcb58" : "#c98a26", 2.8);
  }
}
/** How long a chain is drawn, from its joint down. */
export const CHAIN = 46;
export const paintChain = (ctx: Ctx) =>
  paintLinks(ctx, (t) => ({ x: 0, y: t * CHAIN }));
/** The same with its ends this near each other: it bows out to one side. */
export const SLACK = 27;
export const paintSlackChain = (ctx: Ctx) =>
  paintLinks(ctx, (t) => ({
    x: 15 * Math.sin(t * Math.PI),
    y: t * SLACK + 5 * Math.sin(t * Math.PI * 2) * -0.3,
  }));
