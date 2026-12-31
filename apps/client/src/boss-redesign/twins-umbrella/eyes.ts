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
  far: number;
  gap: number;
  /** The far eye's height, and how much of the far cheek shows. */
  tall: number;
  cheek: number;
  /** How far its irises move toward where it faces, of an eye's half width. */
  gaze: number;
  /** How much of the canopy's own curve its eyes' line follows. */
  curve: number;
}
const TURNED: Turned[] = [
  { near: 1, far: 1, gap: 1, tall: 1, cheek: 1, gaze: 0, curve: 1 },
  {
    near: 1,
    far: 0.84,
    gap: 0.8,
    tall: 0.97,
    cheek: 0.5,
    gaze: 0.06,
    curve: 0.5,
  },
  {
    near: 1.02,
    far: 0.76,
    gap: 0.7,
    tall: 0.94,
    cheek: 0,
    gaze: 0.12,
    curve: 0.4,
  },
];
/** Of the far eye's width: the cloth kept clear outside it. */
const CLEAR = 0.25;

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
      half = w * (far ? t.far : t.near),
      front = spotOn(pre, 0, around * DEG, y).y,
      curved = spotOn(pre, view, around * DEG * out, y).y;
    return {
      at: {
        x: middle.x + out * (apart * t.gap + half),
        y: front + (curved - front) * t.curve,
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
  else if (far) farEye(ctx, it, look, colors, view);
  else openEye(ctx, it, facing(look, TURNED[view].gaze), colors);
  if (brow !== undefined)
    paintBrow(ctx, { x: at.x, y: at.y - h * 1.12 }, eye, brow, pen);
}
/** A look turned with the face: `gaze` more toward the nose. */
const facing = (look: Look, gaze: number): Look => ({
  ...look,
  glance: (look.glance ?? 0) + gaze,
});
/** Drawn this much wider than it shows, so its iris stays round. */
const WHOLE = 1.2;
/** Its far edge: how round it is, and how thick its line. */
const BULGE = { w: 1.14, h: 1.38 };
const RIM = 1.7;
/** The far eye: a whole one, its far part behind the curve of the cloth. */
function farEye(ctx: Ctx, eye: Eye, look: Look, m: EyeColors, view: number) {
  const { at, w, h, out } = eye,
    whole: Eye = {
      ...eye,
      at: { x: at.x + out * w * (WHOLE - 1), y: at.y },
      w: w * WHOLE,
      lashes: [],
      fine: 0.8,
    },
    // Its whole is off to the far side, so the look comes back in as much,
    // then goes out as far as the near eye's goes in: both see one thing.
    seen: Look = {
      ...look,
      // Its edge would cut a tear in half: only the near eye sheds one.
      tear: false,
      glance: 1 - 1 / WHOLE - 0.5 * ((look.glance ?? 0) + TURNED[view].gaze),
    },
    inEdge = (more: number, colors: EyeColors) => {
      const edge = new Path2D();
      edge.ellipse(
        at.x + out * w * (1 - BULGE.w),
        at.y,
        w * BULGE.w + more,
        h * BULGE.h + more,
        0,
        0,
        Math.PI * 2,
      );
      ctx.save();
      ctx.clip(edge);
      openEye(ctx, whole, seen, colors);
      ctx.restore();
    };
  // All dark first, a line wider: what shows past the eye is its far edge.
  inEdge(RIM, { ...m, iris: [m.dark, m.dark], gleam: m.dark });
  inEdge(0, m);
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
