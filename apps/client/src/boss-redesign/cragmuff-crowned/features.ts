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
import { paintBrow, type Lift } from "./brows";
import { paintClosedMouth } from "./closed-mouth";
import type { EyeSet, RamMouth } from "./moods";
import { onSkull } from "./on-skull";
import type { Stuff } from "./palette";

const EYE = { x: 22.5, y: 0.5, w: 17, h: 15.5, iris: 13.2 },
  NOSE = -10.5,
  /** From its nose down to its lip. */
  CLEFT = -15,
  MOUTH = { y: -21.5, half: 10.5 },
  CHEEK = { x: 33, y: -17 },
  FINE = 0.9,
  FINE_MOUTH = 0.85,
  /** Turned three-quarters: how much of the far brow is on his face. */
  FAR_BROW = 0.56,
  /** From the side its eye sits this much further back, clear of its nose. */
  SIDE_BACK = 4,
  /** Three-quarters round, his far eye and cheek close up sooner than the near
   *  ones (scripts/boss-redesign/face-blender): of an eye's width, and how far
   *  in from the skin's own place, so nothing of them leaves his head. */
  FAR = { eye: 0.88, eyeIn: 1.6, cheek: 0.55, cheekIn: 5 };
type Side = 1 | -1;

const isFar = (view: number, side: Side) => view === 1 && side === 1;
/** The eyes a view shows, the far one first. */
export function eyesIn(view: number): (Eye & { side: Side })[] {
  return ([1, -1] as const)
    .map((side) => ({
      side,
      on: onSkull(view, (EYE.x + (view === 2 ? SIDE_BACK : 0)) * side, EYE.y),
    }))
    .filter(({ on }) => on.facing > 0.2)
    .map(({ side, on }) => {
      const far = isFar(view, side);
      return {
        side,
        at: { x: on.x - (far ? FAR.eyeIn : 0), y: on.y },
        w: EYE.w * (0.25 + 0.75 * on.wide) * (far ? FAR.eye : 1),
        h: EYE.h,
        out: side,
        iris: EYE.iris,
        fine: FINE,
        // The far one's lash is round the corner.
        lashes: far ? [] : [[0, 0.3, -0.24, 1.8]],
      };
    });
}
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
    const { x, y, wide, facing } = onSkull(view, CHEEK.x * side, CHEEK.y);
    if (facing < 0.1) continue;
    const far = isFar(view, side);
    wash(
      ctx,
      x - (far ? FAR.cheekIn : 0),
      y,
      (5 + 11 * wide) * (far ? FAR.cheek : 1),
      11,
      alpha(m.blush, red),
      alpha(m.blush, 0),
    );
    // The light on the near one.
    if (side < 0 || view === 0)
      for (const [u, v] of [
        [-4, -3],
        [0.5, -4],
        [5, -3],
      ])
        line(
          ctx,
          through([
            { x: x + u, y: y + v },
            { x: x + u - 1.6, y: y + v + 3.4 },
          ]),
          alpha(m.face[5], 0.75),
          1.1,
        );
  }
}
/** How much of an eye's brow a view shows. */
export const browReach = (view: number, side: Side) =>
  isFar(view, side) ? FAR_BROW : 1;
/** From the side a brow lies along his temple: longer, flatter, and clear of
 *  his profile. */
const SIDE_BROW = { long: 1.3, back: 4.5, lower: 8 };
/** The eye a brow is drawn to, and how it is lifted there. */
function browOn(view: number, eye: Eye, [nose, outer]: Lift): [Eye, Lift] {
  if (view !== 2) return [eye, [nose, outer]];
  const { long, back, lower } = SIDE_BROW;
  return [
    { ...eye, w: eye.w * long, at: { x: eye.at.x - back, y: eye.at.y } },
    [nose, outer - lower],
  ];
}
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
  for (const eye of eyes) {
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
    const [at, lift] = browOn(view, eye, brows[eye.side === -1 ? 0 : 1]);
    paintBrow(ctx, at, lift, browReach(view, eye.side), m);
  }
}

/** Painted on the head itself: it never changes. */
export function paintNose(ctx: Ctx, view: number, m: Stuff) {
  const { x, y, wide, facing } = onSkull(view, 0, NOSE);
  if (facing < 0.05) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.3 + 0.7 * wide, 1);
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
/** From the side its mouth is on the near cheek: at the muzzle's tip it would be edge-on. */
const cheekward = (view: number) => (view === 2 ? -8.5 : 0);
/** Its lip's place `up` off its own line at u, −1 to 1. */
export const onLip = (view: number) => (u: number, up: number) =>
  onSkull(view, u * MOUTH.half + cheekward(view), MOUTH.y + up);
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
  const lip = onLip(view),
    middle = lip(0, -3),
    // Turned away, its far half is shorter: its middle is nearer to us.
    near = lip(-0.35 * (1 - middle.wide), -3),
    { d, filled } = storyMouthPath(mouth, {
      x: near.x,
      y: near.y,
      half: MOUTH.half * 0.8 * (0.35 + 0.65 * middle.wide),
    }),
    mark = new Path2D(d);
  cleft(ctx, view, 0, m);
  if (filled) {
    ctx.fillStyle = alpha("#5a1f1c", 1);
    ctx.fill(mark);
  }
  line(ctx, mark, m.ink, 2.2);
}
