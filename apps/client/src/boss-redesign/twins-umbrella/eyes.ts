// The umbrellas' eyes in each view. Turned, the face is a three-quarter one,
// not the front's squeezed: the far eye is a little smaller, its far edge
// covers part of a round iris, and its lines are finer.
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
import { stroke } from "../sculpt/marks";
import type { Pre } from "../twins/shape";
import { CANOPIES, onCloth, VIEWS } from "./shape";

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

/** How a face three-quarters round differs from the one in front. */
interface Turned {
  /** Of its front width: the near eye, the far one, the gap between them. */
  near: number;
  far: Record<Pre, number>;
  gap: number;
  /** The far eye's height, and how much of the far cheek shows. */
  tall: number;
  cheek: number;
  /** How far its irises move toward where it faces, of an eye's half width. */
  gaze: number;
}
/** As measured in Blender (scripts/boss-redesign/face-blender): Crackle's slim
 *  cloth turns its far eye away sooner than Fizz's wide one. */
const TURNED: Turned[] = [
  { near: 1, far: { fz: 1, ck: 1 }, gap: 1, tall: 1, cheek: 1, gaze: 0 },
  {
    near: 1,
    far: { fz: 0.76, ck: 0.64 },
    gap: 0.8,
    tall: 0.98,
    cheek: 0.5,
    gaze: 0.06,
  },
  {
    near: 1.02,
    far: { fz: 0.64, ck: 0.5 },
    gap: 0.7,
    tall: 0.96,
    cheek: 0,
    gaze: 0.12,
  },
];
/** Of the far eye's width: the cloth kept clear outside it. */
const CLEAR = 0.1;

/** A place on the cloth it holds its own way, as a view shows it. */
export const spotOn = (pre: Pre, view: number, a: number, y: number) =>
  VIEWS[view].at(onCloth(CANOPIES[pre].own, a, y));

export interface PlacedEye {
  at: Pt;
  w: number;
  h: number;
  out: 1 | -1;
  /** On the side turned away. */
  far: boolean;
  /** How much of its cheek shows. */
  cheek: number;
}
/** Both eyes in a view, at a height on the cloth. */
export function eyesIn(pre: Pre, view: number, y: number): PlacedEye[] {
  const { around, w, h } = EYES[pre],
    t = TURNED[view],
    middle = spotOn(pre, view, 0, y),
    apart = spotOn(pre, 0, around * DEG, y).x - w;
  return ([-1, 1] as const).map((out) => {
    const far = view > 0 && out === 1,
      half = w * (far ? t.far[pre] : t.near);
    return {
      at: {
        x: middle.x + out * (apart * t.gap + half),
        // Both on one line, as in front.
        y: spotOn(pre, 0, around * DEG, y).y,
      },
      w: half,
      h: h * (far ? t.tall : 1),
      out,
      far,
      cheek: far ? t.cheek : 1,
    };
  });
}
/** How far to each side of their middle its eyes reach in a view: cheeks,
 *  lashes and the clear cloth outside a far eye too. */
export function eyesSpan(pre: Pre, view: number, y: number) {
  const middle = spotOn(pre, view, 0, y).x,
    [left, right] = eyesIn(pre, view, y).map(({ at, w, out, far, cheek }) => {
      const side = (at.x - middle) * out;
      return Math.max(
        side + w * (far ? 1 + 2 * CLEAR : 1 + LASHES[0][1]) + 1,
        cheek && side + w * (CHEEK.out + CHEEK.w * 0.75),
      );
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
  { view, cheek, brow }: { view: number; cheek: number; brow?: number },
) {
  const { at, w, h, out, far } = eye,
    it: Eye = { at, w, h, out, plump: true, lashes: LASHES };
  if (look !== "dizzy" && eye.cheek)
    wash(
      ctx,
      at.x + out * w * CHEEK.out,
      at.y + cheek,
      w * CHEEK.w,
      h * CHEEK.h,
      alpha(blush, 0.6 * eye.cheek),
      alpha(blush, 0),
      0,
      0.25,
    );
  if (look === "closed") shutEye(ctx, it, far, pen);
  else if (look === "dizzy")
    dizzyEye(ctx, { ...it, w: w * 0.86, h: h * 0.84 }, colors);
  else if (look === "squeezed") squeezedEye(ctx, it, pen, far ? 4 : 4.6);
  else openEye(ctx, far ? farOf(it) : it, lookOf(look, eye, view), colors);
  if (brow !== undefined)
    paintBrow(ctx, { x: at.x, y: at.y - h * 1.12 }, eye, brow, pen);
}
/** The far eye's lines are finer, and it shows one lash of the two. */
const farOf = (it: Eye): Eye => ({
  ...it,
  fine: 0.8,
  lashes: LASHES.slice(0, 1),
});
/** A look turned with the face: both eyes go the same way, on to where it faces. */
function lookOf(look: Look, { far }: PlacedEye, view: number): Look {
  const { gaze } = TURNED[view],
    glance = look.glance ?? 0;
  if (!far) return { ...look, glance: glance + gaze };
  // Narrow, it would cut a tear in half: only the near eye sheds one.
  return { ...look, tear: false, glance: glance - gaze };
}
/** Shut: one soft line, and the same two flicks (one on a far eye). */
function shutEye(ctx: Ctx, { at, w, h, out }: Eye, far: boolean, pen: string) {
  const end = { x: at.x + w * 0.9 * out, y: at.y + h * 0.14 };
  stroke(
    ctx,
    [
      { x: at.x - w * 0.9 * out, y: at.y + h * 0.14 },
      { x: at.x, y: at.y + h * 0.7 },
      end,
    ],
    far ? 3.6 : 4.2,
    pen,
    0.5,
  );
  for (const [, dx, dy, thick] of far ? LASHES.slice(0, 1) : LASHES)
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
/** One heavy brow; `down`: how far its inner end comes down. A far one is
 *  shorter, as thick for its length and at the same slope. */
function paintBrow(
  ctx: Ctx,
  at: Pt,
  { w, out, far }: PlacedEye,
  down: number,
  pen: string,
) {
  const wide = w * (far ? 0.92 : 0.86),
    slope = far ? down * 0.85 : down;
  stroke(
    ctx,
    [
      { x: at.x - wide * out, y: at.y + slope },
      { x: at.x, y: at.y - 5 + slope * 0.35 },
      { x: at.x + wide * out, y: at.y - slope * 0.4 },
    ],
    far ? 5.4 : 6.6,
    pen,
    0.4,
  );
}
