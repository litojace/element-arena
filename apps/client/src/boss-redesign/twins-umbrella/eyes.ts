// The umbrellas' eyes in each view, laid on the cloth and turned with it
// (sculpt/laid.ts), so the far socket stays in line with the near one.
import { wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import {
  dizzyEye,
  openEye,
  squeezedEye,
  type Eye,
  type EyeColors,
  type Lash,
  type Look,
} from "../kit/eye";
import { DEG, type Pt } from "../kit/view";
import { laidOn, lieOn, type Lying, type OnFront } from "../sculpt/laid";
import { stroke } from "../sculpt/marks";
import type { Pre } from "../twins/shape";
import {
  CANOPIES,
  clothField,
  onCloth,
  reach,
  VIEWS,
  type Hold,
} from "./shape";

/** Its eyes: how far round from its middle, their size, and its cheeks. */
export const EYES: Record<
  Pre,
  { around: number; w: number; h: number; cheek: number }
> = {
  fz: { around: 18.5, w: 19, h: 20, cheek: 17 },
  ck: { around: 25, w: 17.5, h: 18.5, cheek: 18 },
};
/** Two small flicks at the outer corner. */
const LASHES: Lash[] = [
  [0, 0.17, 0, 2.2],
  [2, 0.12, -0.1, 1.8],
];
/** A cheek: its size, of an eye's, and how far out of the eye's middle it is. */
const CHEEK = { w: 0.62, h: 0.4, out: 0.7 };

/** A place on the cloth it holds its own way, as a view shows it. */
export const spotOn = (pre: Pre, view: number, a: number, y: number) =>
  VIEWS[view].at(onCloth(CANOPIES[pre].own, a, y));

/** From the side Crackle's face slides back toward us a little: on so slim a
 *  cloth half his far eye would be round the edge. In degrees, by view. */
export const SLID: Record<Pre, number[]> = { fz: [0, 0, 0], ck: [0, 0, 9] };
const laidFor = (pre: Pre): OnFront =>
  laidOn({
    skin: clothField(CANOPIES[pre].own),
    views: VIEWS.slice(0, 3),
    slid: SLID[pre],
  });
/** Where its front face goes as its cloth turns. */
export const onCanopy: Record<Pre, OnFront> = {
  fz: laidFor("fz"),
  ck: laidFor("ck"),
};
/** The middle of its face at a height, as a view shows it. */
export const faceAt = (pre: Pre, view: number, y: number): Pt =>
  onCanopy[pre](view, spotOn(pre, 0, 0, y));

export interface PlacedEye {
  /** How it lies on the cloth, drawn at its size in front. */
  on: Lying;
  w: number;
  h: number;
  out: 1 | -1;
  /** On the side turned away. */
  far: boolean;
  /** Its cheek: its middle, and how much of its width shows. */
  cheek: Pt & { shows: number };
}
/** Kept this far inside the cloth's edge, from the front and as it turns. */
const CLEAR = { front: 2.5, turned: 1 };
/** Half the width a cloth has for eyes at a height, `up` half their own. */
export function roomOn(
  pre: Pre,
  hold: Hold,
  { y, up, turned }: { y: number; up: number; turned: boolean },
) {
  // Turned on its own cloth they lean as its edge does; else their corners
  // have to keep clear of it too.
  const leaning = turned && hold === "own",
    rows = leaning ? [0] : [-up, 0, up];
  return (
    Math.min(
      ...rows.map((dy) => reach(CANOPIES[pre][hold], y + dy, Math.PI / 2)),
    ) - (leaning ? CLEAR.turned : CLEAR.front)
  );
}
/** How much of their width its eyes keep from the front, to fit its cloth. */
export function frontFit(pre: Pre, y: number) {
  const { left, right } = eyesSpan(pre, 0, y),
    room = roomOn(pre, "own", { y, up: EYES[pre].h, turned: false });
  return Math.min(1, (2 * room) / (left + right));
}
/** Both eyes in a view, at a height on the cloth. */
export function eyesIn(pre: Pre, view: number, y: number): PlacedEye[] {
  const { around, w, h, cheek } = EYES[pre],
    laid = onCanopy[pre],
    // Turned, it is the front as it shows, already narrowed to fit.
    fit = view ? frontFit(pre, y) : 1;
  return ([-1, 1] as const).map((out) => {
    const { x, y: level } = spotOn(pre, 0, around * DEG, y),
      front = { x: x * out * fit, y: level },
      under = { x: front.x + out * w * fit * CHEEK.out, y: level + cheek },
      rosy = lieOn(laid, view, under, {
        w: w * fit * CHEEK.w,
        h: h * CHEEK.h,
      });
    return {
      on: lieOn(laid, view, front, { w: w * fit, h }),
      w: w * fit,
      h,
      out,
      far: view > 0 && out === 1,
      cheek: { x: rosy.x, y: rosy.y, shows: Math.max(0, rosy.across.x) },
    };
  });
}
/** How far to each side of their middle its eyes reach in a view, a near
 *  one's lashes and cheek with it. */
export function eyesSpan(pre: Pre, view: number, y: number) {
  const middle = faceAt(pre, view, y).x,
    [left, right] = eyesIn(pre, view, y).map(({ on, w, out, far, cheek }) => {
      const wide = far ? 1 : 1 + LASHES[0][1],
        eye = (on.x - middle) * out + w * on.across.x * wide + 1,
        rosy = (cheek.x - middle) * out + w * CHEEK.w * cheek.shows * 0.75;
      return far ? eye : Math.max(eye, rosy);
    });
  return { left, right };
}

export type Shut = "squeezed" | "closed" | "dizzy";
/** One eye, its cheek under it, and its brow if it has one. */
export function paintEye(
  ctx: Ctx,
  eye: PlacedEye,
  look: Look | Shut,
  { colors, blush, pen }: { colors: EyeColors; blush: string; pen: string },
  brow?: number,
) {
  const { on, w, h, out, far, cheek } = eye,
    at = { x: 0, y: 0 },
    // The far one's outer lashes are round the edge.
    it: Eye = { at, w, h, out, plump: true, lashes: far ? [] : LASHES };
  if (look !== "dizzy" && cheek.shows > 0.15)
    wash(
      ctx,
      cheek.x,
      cheek.y,
      w * CHEEK.w * cheek.shows,
      h * CHEEK.h,
      alpha(blush, 0.6),
      alpha(blush, 0),
      0,
      0.25,
    );
  ctx.save();
  ctx.transform(on.across.x, on.across.y, on.down.x, on.down.y, on.x, on.y);
  if (look === "closed") shutEye(ctx, it, pen);
  else if (look === "dizzy")
    dizzyEye(ctx, { ...it, w: w * 0.86, h: h * 0.84 }, colors);
  else if (look === "squeezed") squeezedEye(ctx, it, pen, 4.6);
  // Narrow, it would cut a tear in half: only the near eye sheds one.
  else openEye(ctx, it, far ? { ...look, tear: false } : look, colors);
  if (brow !== undefined)
    paintBrow(ctx, { x: 0, y: -h * 1.12 }, eye, brow, pen);
  ctx.restore();
}
/** Shut: one soft line, and the same two flicks (none on a far eye). */
function shutEye(ctx: Ctx, { at, w, h, out, lashes = [] }: Eye, pen: string) {
  const end = { x: at.x + w * 0.9 * out, y: at.y + h * 0.14 };
  stroke(
    ctx,
    [
      { x: at.x - w * 0.9 * out, y: at.y + h * 0.14 },
      { x: at.x, y: at.y + h * 0.7 },
      end,
    ],
    4.2,
    pen,
    0.5,
  );
  for (const [, dx, dy, thick] of lashes)
    stroke(
      ctx,
      [
        end,
        { x: end.x + (dx / 2) * w * out, y: end.y + (dy / 2 + 0.03) * h },
        { x: end.x + dx * w * out, y: end.y + (dy + 0.12) * h },
      ],
      thick,
      pen,
    );
}
/** One heavy brow; `down`: how far its inner end comes down. */
function paintBrow(
  ctx: Ctx,
  at: Pt,
  { w, out }: PlacedEye,
  down: number,
  pen: string,
) {
  const wide = w * 0.86;
  stroke(
    ctx,
    [
      { x: at.x - wide * out, y: at.y + down },
      { x: at.x, y: at.y - 5 + down * 0.35 },
      { x: at.x + wide * out, y: at.y - down * 0.4 },
    ],
    6.6,
    pen,
    0.4,
  );
}
