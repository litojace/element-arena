// Its features, each laid on its own skin as a view turns it: a broad soft
// nose, gold eyes under cream brows, and a mouth pushed up in the middle.
import type { StoryMouth } from "../../art/story-faces";
import { storyMouthPath } from "../../art/story-mouth";
import { dot, line, type Ctx } from "../kit/brush";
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
import { vec, type Pt } from "../kit/view";
import { blush, stroke } from "../sculpt/marks";
import { flareNostrils, puffedCheeks, type RamMouth } from "./huff";
import { HEAD_VIEWS } from "./measures";
import type { EyeSet } from "./moods";
import { onSkull } from "./on-skull";
import type { Stuff } from "./palette";

const EYE = { x: 22.8, y: 1.5, w: 16.4, h: 16 },
  NOSE = -12.5,
  MOUTH = { y: -23.5, half: 16 },
  FINE = 0.9,
  LIP = 0.85;
type Side = 1 | -1;

/** The eyes a view shows, the far one first. */
export function eyesIn(view: number): (Eye & { side: Side })[] {
  return ([1, -1] as const)
    .map((side) => ({ side, on: onSkull(view, EYE.x * side, EYE.y) }))
    .filter(({ on }) => on.facing > 0.2)
    .map(({ side, on }) => ({
      side,
      at: { x: on.x, y: on.y },
      w: EYE.w * (0.25 + 0.75 * on.wide),
      h: EYE.h,
      out: side,
      fine: FINE,
      lashes: [
        [0, 0.34, -0.2, 1.7],
        [2, 0.28, -0.36, 1.35],
      ],
    }));
}
const eyeColors = (m: Stuff): EyeColors => ({
  skin: m.face,
  iris: m.iris,
  gleam: "#fffdf4",
  dark: "#1b0d08",
  sky: "#bfe4ff",
});

function brow(
  ctx: Ctx,
  view: number,
  side: Side,
  [nose, outer]: [number, number],
  m: Stuff,
  thick = 1,
) {
  const V = HEAD_VIEWS[view],
    a = V.at(vec(6.5 * side, 20 + nose, 42)),
    c = V.at(vec(43 * side, 22 + outer, 34)),
    b = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 - 5.5 },
    up = (p: Pt, by: number): Pt => ({ x: p.x, y: p.y - by });
  stroke(ctx, [a, b, c], 3.7 * thick + 1.9, m.line, 0.4);
  stroke(
    ctx,
    [up(a, 0.4), up(b, 1.2), up(c, 0.4)],
    3.7 * thick,
    m.cream[4],
    0.4,
  );
}
/** `aside`: how far its eyes look across the screen and down, of their size. */
export function paintEyes(
  ctx: Ctx,
  view: number,
  { eye: look, brows, thick, pale }: EyeSet,
  m: Stuff,
  aside: Pt = { x: 0, y: 0 },
) {
  const colors = eyeColors(m),
    eyes = eyesIn(view);
  for (const { side } of eyes) {
    const cheek = onSkull(view, 34 * side, -16);
    if (cheek.facing > 0.1 && !pale)
      blush(ctx, cheek, 12 * cheek.wide, 7.6, m.blush, 0.55);
  }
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
    brow(ctx, view, eye.side, brows[eye.side === -1 ? 0 : 1], m, thick);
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
  nose.moveTo(0, 6.5);
  nose.bezierCurveTo(-4, 5.4, -12, 1.6, -10, -3);
  nose.bezierCurveTo(-8, -6.4, 8, -6.4, 10, -3);
  nose.bezierCurveTo(12, 1.6, 4, 5.4, 0, 6.5);
  line(ctx, nose, m.line, 2.6);
  ctx.fillStyle = "#c9786a";
  ctx.fill(nose);
  dot(ctx, -3.4, -2.8, 3.6, 1.5, "#ffd9cc", -0.12);
  dot(ctx, -5.2, 0.8, 1.7, 1.2, "#4a1f18", 0.5);
  dot(ctx, 5.2, 0.8, 1.7, 1.2, "#4a1f18", -0.5);
  ctx.restore();
}
/** Each nostril its steam blows from: both, or the near one in profile. */
const nostrilsOf = (view: number) =>
  (view === 2 ? [-1] : [-1, 1]).map((side) => ({
    at: onSkull(view, side * 5.2, NOSE - 0.8),
    side,
  }));
export const nostrilsIn = (view: number): Pt[] =>
  nostrilsOf(view).map(({ at }) => at);

/** From the side its mouth is on the near cheek, a wide one further back: at the muzzle's tip it would be edge-on. */
const cheekward = (view: number, wide: number) => (view === 2 ? -12 * wide : 0);
/** Its lip's place `up` off its own line at u, −1 to 1. */
const onLip =
  (view: number, wide = 1) =>
  (u: number, up: number) =>
    onSkull(view, u * MOUTH.half + cheekward(view, wide), MOUTH.y + up);
/** From the nose down to the lip. */
function cleft(ctx: Ctx, view: number, down: number, m: Stuff) {
  const a = onSkull(view, 0, NOSE - 6.5),
    b = onSkull(view, 0, MOUTH.y + down);
  if (b.facing < 0.05) return;
  const mark = new Path2D();
  mark.moveTo(a.x, a.y);
  mark.lineTo(b.x, b.y);
  line(ctx, mark, m.line, 2);
}
export function paintMouth(ctx: Ctx, view: number, shape: RamMouth, m: Stuff) {
  const on = onLip(view, Math.max(1, shape.half));
  const colors: MouthColors = {
    mouth: m.line,
    tongue: "#e88478",
    tooth: "#fff6e6",
    gleam: m.face[5],
    dark: m.ink,
    fine: LIP,
  };
  cleft(ctx, view, shape.line(0), m);
  puffedCheeks(ctx, on, shape, m, LIP);
  drawMouth(ctx, on, shape, colors);
  if (shape.flared) flareNostrils(ctx, nostrilsOf(view), m);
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
