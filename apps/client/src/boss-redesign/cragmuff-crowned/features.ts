// Its features, each laid on its own skin as a view turns it: a small flat
// nose, gold eyes under heavy brows, red cheeks, and a mouth pulled down.
import type { StoryMouth } from "../../art/story-faces";
import { storyMouthPath } from "../../art/story-mouth";
import { dot, line, through, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import {
  closedEye,
  dizzyEye,
  openEye,
  squeezedEye,
  type Eye,
  type EyeColors,
} from "../kit/eye";
import { drawMouth, type MouthColors } from "../kit/mouth";
import type { Pt } from "../kit/view";
import { paintBrow, type Round } from "./brows";
import { paintClosedMouth } from "./closed-mouth";
import type { EyeSet, RamMouth } from "./moods";
import { layOn, lieOn, SLIVER, type Lying } from "../sculpt/laid";
import { onFace, onSkull } from "./on-skull";
import type { Stuff } from "./palette";

const EYE = { x: 22.5, y: 0.5, w: 17, h: 15.5, iris: 13.2 },
  NOSE = -10.5,
  /** From its nose down to its lip. */
  CLEFT = -15,
  MOUTH = { y: -21.5, half: 10.5 },
  CHEEK = { x: 33, y: -17 },
  FINE = 0.9,
  FINE_MOUTH = 0.85,
  /** Its nose, half its size. */
  SNOUT = { w: 8.4, h: 4.6 };
type Side = 1 | -1;
type Size = { w: number; h: number };

/** Where a feature of the front lies in a view, `w` and `h` half its size. */
const lies = (view: number, x: number, y: number, size: Size): Lying =>
  lieOn(onFace, view, onSkull(0, x, y), size);
/** An eye from the front, about its own middle. */
const frontEye = (side: Side, far: boolean): Eye => ({
  at: { x: 0, y: 0 },
  w: EYE.w * (0.25 + 0.75 * onSkull(0, EYE.x * side, EYE.y).wide),
  h: EYE.h,
  out: side,
  iris: EYE.iris,
  fine: FINE,
  // The far one's lash is round the corner.
  lashes: far ? [] : [[0, 0.3, -0.24, 1.8]],
});
export interface RamEye {
  side: Side;
  /** As it is from the front, and how that lies on the head now. */
  eye: Eye;
  on: Lying;
}
/** The eyes a view shows, the far one first. */
export const eyesIn = (view: number): RamEye[] =>
  ([1, -1] as const)
    .map((side) => {
      const eye = frontEye(side, view > 0 && side === 1);
      return { side, eye, on: lies(view, EYE.x * side, EYE.y, eye) };
    })
    .filter(({ on }) => on.across.x > SLIVER);
const eyeColors = (m: Stuff): EyeColors => ({
  skin: m.face,
  iris: m.iris,
  gleam: "#fffdf4",
  dark: "#1b0d08",
  sky: "#bfe4ff",
});

/** Red with the cold, or with temper: how `red`. */
function cheeks(ctx: Ctx, view: number, red: number, m: Stuff) {
  for (const side of [-1, 1] as const) {
    const size = {
        w: 5 + 11 * onSkull(0, CHEEK.x * side, CHEEK.y).wide,
        h: 11,
      },
      on = lies(view, CHEEK.x * side, CHEEK.y, size);
    if (on.across.x < SLIVER) continue;
    ctx.save();
    layOn(ctx, on);
    wash(ctx, 0, 0, size.w, size.h, alpha(m.blush, red), alpha(m.blush, 0));
    // The light on it.
    for (const [x, y] of [
      [-4, -3],
      [0.5, -4],
      [5, -3],
    ])
      line(
        ctx,
        through([
          { x, y },
          { x: x - 1.6, y: y + 3.4 },
        ]),
        alpha(m.face[5], 0.75),
        1.1,
      );
    ctx.restore();
  }
}
/** Where a place beside an eye's middle goes, for what lies round the head there. */
export const roundHead = (view: number, side: Side): Round | undefined => {
  if (!view) return undefined;
  const { x, y } = onSkull(0, EYE.x * side, EYE.y);
  return (by) => onFace(view, { x: x + by.x, y: y + by.y });
};
/** `aside`: how far its eyes look across the screen and down, of their size. */
export function paintEyes(
  ctx: Ctx,
  view: number,
  { eye: look, brows, red }: EyeSet,
  m: Stuff,
  aside: Pt = { x: 0, y: 0 },
) {
  const colors = eyeColors(m),
    eyes = eyesIn(view);
  cheeks(ctx, view, red ?? 0.55, m);
  for (const { side, eye, on } of eyes) {
    ctx.save();
    layOn(ctx, on);
    if (look === "closed") closedEye(ctx, eye, colors);
    else if (look === "dizzy") dizzyEye(ctx, eye, colors);
    else if (look === "hurt") squeezedEye(ctx, eye, colors.dark, 3);
    else
      openEye(
        ctx,
        eye,
        {
          ...look,
          glance: (look.glance ?? 0) - aside.x * eye.out,
          drop: (look.drop ?? 0) + aside.y,
        },
        colors,
      );
    ctx.restore();
    const round = roundHead(view, side),
      lift = brows[side === -1 ? 0 : 1];
    if (round) paintBrow(ctx, eye, lift, m, round);
    else paintBrow(ctx, { ...eye, at: on }, lift, m);
  }
}

/** Painted on the head itself: it never changes. */
export function paintNose(ctx: Ctx, view: number, m: Stuff) {
  if (onSkull(view, 0, NOSE).facing < 0.05) return;
  ctx.save();
  layOn(ctx, lies(view, 0, NOSE, SNOUT));
  const nose = new Path2D();
  nose.moveTo(0, 4.6);
  nose.bezierCurveTo(-3.4, 3.8, -9.6, 0.8, -8.4, -2.4);
  nose.bezierCurveTo(-7, -4.6, 7, -4.6, 8.4, -2.4);
  nose.bezierCurveTo(9.6, 0.8, 3.4, 3.8, 0, 4.6);
  line(ctx, nose, m.line, 2.2);
  ctx.fillStyle = "#e08d84";
  ctx.fill(nose);
  dot(ctx, -2.6, -2.2, 3.2, 1.1, "#ffdcd2", -0.1);
  dot(ctx, -4.6, 0.6, 1.5, 0.95, "#5a231d", 0.45);
  dot(ctx, 4.6, 0.6, 1.5, 0.95, "#5a231d", -0.45);
  ctx.restore();
}
/** Its lip's place `up` off its own line at u, −1 to 1. */
export const onLip = (view: number) => (u: number, up: number) =>
  onSkull(view, u * MOUTH.half, MOUTH.y + up);
/** From the nose down to the lip. */
function cleft(ctx: Ctx, view: number, down: number, m: Stuff) {
  const a = onSkull(view, 0, CLEFT),
    b = onSkull(view, 0, MOUTH.y + down);
  if (b.facing < 0.05) return;
  const mark = new Path2D();
  mark.moveTo(a.x, a.y);
  mark.lineTo(b.x, b.y);
  line(ctx, mark, m.line, 2);
}
export function paintMouth(ctx: Ctx, view: number, shape: RamMouth, m: Stuff) {
  const colors: MouthColors = {
    mouth: m.line,
    tongue: "#e88478",
    tooth: "#fff6e6",
    gleam: m.face[5],
    dark: m.ink,
    fine: FINE_MOUTH,
  };
  cleft(ctx, view, shape.line(0), m);
  const lip = onLip(view);
  if (shape.gape) drawMouth(ctx, lip, shape, colors);
  else
    paintClosedMouth(ctx, lip, shape, {
      ink: colors.mouth,
      gleam: colors.gleam,
      fine: FINE_MOUTH,
    });
  if (shape.pushed)
    // The lower lip pushed up under it.
    line(
      ctx,
      through([-0.38, 0, 0.38].map((u) => lip(u, u ? -8.1 : -7.1))),
      alpha(m.line, 0.45),
      1.3,
    );
}
/** One of the story's mouths (art/story-mouth.ts). */
export function paintStoryMouth(
  ctx: Ctx,
  view: number,
  mouth: StoryMouth,
  m: Stuff,
) {
  const { d, filled } = storyMouthPath(mouth, {
      x: 0,
      y: 0,
      half: MOUTH.half * 0.8,
    }),
    mark = new Path2D(d);
  cleft(ctx, view, 0, m);
  ctx.save();
  layOn(ctx, lies(view, 0, MOUTH.y - 3, { w: MOUTH.half * 0.8, h: 3 }));
  if (filled) {
    ctx.fillStyle = alpha("#5a1f1c", 1);
    ctx.fill(mark);
  }
  line(ctx, mark, m.ink, 2.2);
  ctx.restore();
}
