// Its features, each laid on the moon's own skin as a view turns it: eyes sewn
// shut with thread, or open and wet; brows, blush and mouth.
import { dot, line, type Ctx } from "../kit/brush";
import {
  dizzyEye,
  openEye,
  squeezedEye,
  type Eye,
  type EyeColors,
} from "../kit/eye";
import { drawMouth, type MouthColors, type MouthShape } from "../kit/mouth";
import { vec, type Pt } from "../kit/view";
import { blush, stroke } from "../sculpt/marks";
import { onFace } from "../sculpt/on-face";
import { crescent } from "./crescent";
import { FACE_VIEWS, MOON_VIEWS, SPINE } from "./measures";
import type { EyeSet } from "./moods";
import type { Stuff } from "./palette";

export const onMoon = onFace({
  skin: crescent,
  views: FACE_VIEWS,
  front: 90,
  edge: 4,
});
const EYE = { x: 43, y: 100, w: 30, h: 27.5 },
  CHEEK = { x: 77, y: 79 },
  MOUTH = { y: 66, half: 23 },
  /** A feature nearer its edge than this is round the corner. */
  SEEN = 0.16;
type Side = 1 | -1;

/** Turned from us, its whole face keeps to the cheek we see. */
const CHEEKWARD = [0, -6, -21];
const onCheek = (view: number, x: number, y: number) =>
  onMoon(view, x + CHEEKWARD[view], y);
/** Half turned, its far eye goes round the curve: this much further out than
 *  on the front of its face, and this much narrower. Its cheek comes in by as
 *  much as keeps a little of it in sight. */
const ROUND_THE_CURVE = { out: 6, narrow: 0.7, cheek: -13 };
/** The eyes a view shows, the far one first. */
export function eyesIn(view: number): (Eye & { side: Side; wide: number })[] {
  return ([1, -1] as const)
    .map((side) => {
      const far = isFar(view, side),
        x = EYE.x * side + (far ? ROUND_THE_CURVE.out : 0);
      return {
        side,
        on: onCheek(view, x, EYE.y),
        narrow: far ? ROUND_THE_CURVE.narrow : 1,
      };
    })
    .filter(({ on }) => on.facing > SEEN)
    .map(({ side, on, narrow }) => ({
      side,
      wide: on.wide * narrow,
      at: { x: on.x, y: on.y },
      w: EYE.w * (0.22 + 0.78 * on.wide) * narrow,
      h: EYE.h,
      out: side,
      plump: true,
      lashes: [
        [0, 0.3, 0.02, 2.4],
        [2, 0.24, -0.16, 2],
      ],
    }));
}
/** How a shut eye is sewn: how deep its arc hangs, how thick its thread and
 *  its lashes are, and where each lash starts and which way it runs. */
interface Stitches {
  deep: number;
  thread: number;
  lash: number;
  lashes: [x: number, y: number, dx: number, dy: number][];
}
const FACING_US: Stitches = {
  deep: 19,
  thread: 5.6,
  lash: 3.6,
  lashes: [
    [15, -1, 9, 4],
    [8, 5, 6, 9],
    [-2, 7.4, 0.5, 10],
  ],
};
/** Turned away it is half as wide: a finer thread and lashes further apart, or
 *  they run into one dark blot at the size players see. */
const TURNED_AWAY: Stitches = {
  deep: 13,
  thread: 3.6,
  lash: 2.3,
  lashes: [
    [14.5, -2.6, 11.5, 3.4],
    [8, 1.8, 7, 8.5],
  ],
};
/** Round the curve, its outer lashes are short: they end before the outline. */
const ROUND_IT: Stitches = {
  ...TURNED_AWAY,
  lashes: [
    [14.5, -2.6, 7.5, 2.6],
    [7, 2.2, 5.5, 8],
  ],
};
/** An eye narrower than these is turned away, or going round the curve. */
const NARROW = 0.7,
  NARROWEST = 0.45;
const stitchesOf = (wide: number) =>
  wide < NARROWEST ? ROUND_IT : wide < NARROW ? TURNED_AWAY : FACING_US;
/** A shut eye with its lashes, sewn in thread. */
function sewnEye(ctx: Ctx, eye: Eye & { wide: number }, color: string) {
  const sewn = stitchesOf(eye.wide),
    k = EYE.w / 20,
    across = k * (0.25 + 0.75 * eye.wide) * eye.out,
    on = (x: number, y: number): Pt => ({
      x: eye.at.x + x * across,
      y: eye.at.y + y * k,
    });
  stroke(ctx, [on(-17, -5), on(0, sewn.deep), on(18, -6)], sewn.thread, color);
  for (const [x, y, dx, dy] of sewn.lashes)
    stroke(
      ctx,
      [on(x, y), on(x + dx * 0.55, y + dy * 0.5), on(x + dx, y + dy)],
      sewn.lash,
      color,
      0.3,
    );
}
/** The rounds that make up the moon as a view shows it. */
const roundsOf = (view: number) =>
  SPINE.flatMap(({ x, y, z, r }) =>
    [1, -1].map((side) => {
      const p = MOON_VIEWS[view].at(vec(x * side, y, z));
      return { x: p.x, y: p.y, r };
    }),
  );
/** Its outline: nothing of its face hangs over it. */
const edgeOf = (view: number): Path2D => {
  const edge = new Path2D();
  for (const { x, y, r } of roundsOf(view)) {
    edge.moveTo(x + r, y);
    edge.arc(x, y, r, 0, Math.PI * 2);
  }
  return edge;
};
/** Whether a view's moon is under all of a spot this wide. */
export const isOnMoon = (view: number, at: Pt, wide = 0) =>
  roundsOf(view).some(
    ({ x, y, r }) => Math.hypot(at.x - x, at.y - y) + wide / 2 <= r,
  );
/** Turned, its brows keep under the edge of the hollow. */
const LOWER = [0, 5, 6];
const BROW_WIDE = 7;
/** Whether it is the eye that goes round the curve, half turned. */
const isFar = (view: number, side: Side) => view === 2 && side === 1;
/** How thick a brow is at its thickest. */
export const browWide = (view: number, side: Side) =>
  isFar(view, side) ? BROW_WIDE * ROUND_THE_CURVE.narrow : BROW_WIDE;
/** Where a brow runs, from the nose out. */
export function browLine(
  view: number,
  side: Side,
  { down, up }: NonNullable<EyeSet["brow"]>,
): [Pt, Pt, Pt] {
  const at = (out: number, over: number) => {
    const round = isFar(view, side) ? ROUND_THE_CURVE.out : 0,
      p = onCheek(view, out * side + round, EYE.y + over - LOWER[view]);
    return { x: p.x, y: p.y };
  };
  const inner = 25 + up - down,
    outer = 24 + up + down * 0.4;
  return [
    at(view === 2 ? 30 : 18, inner),
    // As short as the far one is, a full bow would hook it.
    at(44, isFar(view, side) ? (inner + outer) / 2 + 2 : 31 + up - down * 0.3),
    at(69, outer),
  ];
}
export function paintEyes(ctx: Ctx, view: number, set: EyeSet, m: Stuff) {
  const colors: EyeColors = set.blaze ? { ...m.eyes, iris: m.blaze } : m.eyes;
  ctx.save();
  ctx.clip(edgeOf(view));
  for (const side of [1, -1] as const) {
    const round = isFar(view, side) ? ROUND_THE_CURVE.cheek : 0,
      cheek = onCheek(view, CHEEK.x * side + round, CHEEK.y);
    if (cheek.facing > SEEN)
      blush(ctx, cheek, 15 * cheek.wide, 10, m.blush, 0.6);
  }
  const shown = eyesIn(view);
  for (const eye of shown) {
    // One eye open, and only one in sight: that is the open one.
    const look = set.eyes[eye.side === 1 || shown.length === 1 ? 1 : 0];
    if (look === "asleep") sewnEye(ctx, eye, m.line);
    else if (look === "dizzy") {
      dot(ctx, eye.at.x, eye.at.y, eye.w * 0.86, eye.h * 0.84, colors.dark);
      dizzyEye(ctx, { ...eye, w: eye.w * 0.8, h: eye.h * 0.8 }, colors);
    } else if (look === "hurt") squeezedEye(ctx, eye, m.line, 5);
    else {
      const lashes = eye.lashes?.slice(0, set.lashes);
      openEye(ctx, { ...eye, lashes }, look, colors);
    }
    if (set.brow)
      stroke(
        ctx,
        browLine(view, eye.side, set.brow),
        browWide(view, eye.side),
        m.brow,
        0.4,
      );
  }
  ctx.restore();
}
export function paintMouth(
  ctx: Ctx,
  view: number,
  shape: MouthShape,
  m: Stuff,
) {
  const colors: MouthColors = {
    mouth: m.line,
    tongue: "#f0806c",
    tooth: "#fffaf0",
    gleam: "#fffbe8",
    dark: "#2c1020",
    fine: 1.7,
  };
  drawMouth(
    ctx,
    (u, up) => onCheek(view, u * MOUTH.half, MOUTH.y + up),
    shape,
    colors,
  );
}
/** Where its breath comes out. */
export const lipsAt = (view: number): Pt => onCheek(view, 0, 63);

/** A big soft Z. */
export function paintZed(ctx: Ctx, size: number) {
  const p = new Path2D(),
    s = size / 2;
  p.moveTo(-s, -s);
  p.lineTo(s, -s);
  p.lineTo(-s, s);
  p.lineTo(s, s);
  line(ctx, p, "#33268c", size * 0.46);
  line(ctx, p, "#ffffff", size * 0.2);
}
/** A small bolt out of its storm. */
export function paintBolt(ctx: Ctx) {
  const p = new Path2D();
  for (const [i, [x, y]] of [
    [4, 0],
    [-9, 17],
    [0, 17],
    [-6, 36],
    [13, 11],
    [4, 11],
    [12, 0],
  ].entries())
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  p.closePath();
  line(ctx, p, "#4a2410", 4.4);
  ctx.fillStyle = "#ffe05a";
  ctx.fill(p);
}
