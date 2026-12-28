// A twin's face on whatever its body is, from the front and in profile. The
// body says where its skin is; the mood says what the face does.
import type { Ctx } from "../../../../../apps/client/src/boss-redesign/kit/brush";
import type { Look } from "../../../../../apps/client/src/boss-redesign/kit/eye";
import {
  DEG,
  vec,
  viewAt,
  type Pt,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { blush } from "../../marks";
import type { Field } from "../../shapes";
import {
  brow,
  dizzy,
  eye,
  lips,
  openMouth,
  type EyeSize,
  type MouthLook,
} from "../face";
import type { TwinColors } from "./palette";

export type Turn = "front" | "side";
/** In profile a twin faces screen right. */
export const VIEW_OF = { front: viewAt(0, 0), side: viewAt(90 * DEG, 2) };

export interface TwinFace {
  look: Look | "dizzy" | "squeezed";
  brow?: number;
  mouth: MouthLook | "flat" | "wobble" | "smile";
  cross?: boolean;
}
/** Where a body wears its face: degrees round from its front, and heights. */
export interface FacePlan {
  eyes: { around: number; y: number } & EyeSize;
  mouth: number;
  cheeks: number;
  /** The mouth's size, of what the mood asks. */
  size: number;
}
/** In profile the one eye and the mouth stay clear of the edge, this far round. */
const PROFILE = { eye: 60, mouth: 45, cheek: 76, thin: 0.72 };

/** The skin of a body at an angle round the upright through (x, z). */
export function skinOf(field: Field, x = 0, z = 0) {
  return (around: number, y: number): Vec => {
    const s = Math.sin(around * DEG),
      c = Math.cos(around * DEG);
    let r = 150;
    while (r > 0 && field(x + s * r, y, z + c * r) > 0.4) r -= 0.4;
    return vec(x + s * r, y, z + c * r);
  };
}
export function paintFace(
  ctx: Ctx,
  turn: Turn,
  /** Where a place on the body shows on screen. */
  at: (around: number, y: number) => Pt,
  plan: FacePlan,
  face: TwinFace,
  colors: TwinColors,
) {
  const side = turn === "side",
    thin = side ? PROFILE.thin : 1,
    { around, y, w, h } = plan.eyes,
    list: [Pt, 1 | -1][] = side
      ? [[at(-PROFILE.eye, y), -1]]
      : [
          [at(-around, y), -1],
          [at(around, y), 1],
        ];
  for (const a of side ? [-PROFILE.cheek] : [-around * 1.72, around * 1.72]) {
    const c = at(a, plan.cheeks);
    blush(ctx, c, w * 0.62 * thin, h * 0.4, colors.blush, 0.6);
  }
  for (const [p, out] of list) {
    if (face.look === "dizzy") dizzy(ctx, p, w * 0.76, colors.pen, "#fffdf0");
    else if (face.look === "squeezed")
      squeezed(ctx, p, out, w * thin, colors.pen);
    else
      eye(
        ctx,
        p,
        out,
        { w: w * thin, h },
        face.look,
        face.cross ? colors.cross : colors.eyes,
      );
    if (face.brow !== undefined)
      brow(
        ctx,
        { x: p.x, y: p.y - h * 1.12 },
        out,
        w * 0.86 * thin,
        face.brow,
        colors.pen,
        h * 0.34,
      );
  }
  const m = at(side ? -PROFILE.mouth : 0, plan.mouth),
    k = plan.size;
  if (typeof face.mouth === "object") {
    const { w, h, corners, teeth } = face.mouth;
    openMouth(ctx, m, {
      w: w * k * (side ? 0.6 : 1),
      h: h * k,
      corners: corners * k,
      teeth: teeth && teeth * k,
    });
  } else
    lips(ctx, mouthLine(m, face.mouth, k * (side ? 0.62 : 1)), colors.pen, 3.6);
}
/** Shut tight: two strokes that meet at its inner corner, like > and <. */
function squeezed(ctx: Ctx, p: Pt, out: 1 | -1, w: number, pen: string) {
  lips(
    ctx,
    [
      { x: p.x + out * w * 0.7, y: p.y - w * 0.5 },
      { x: p.x - out * w * 0.9, y: p.y },
      { x: p.x + out * w * 0.7, y: p.y + w * 0.5 },
    ],
    pen,
    4.6,
  );
}
function mouthLine(
  m: Pt,
  kind: "flat" | "wobble" | "smile",
  k: number,
): [Pt, Pt, Pt] {
  const w = 17 * k,
    bend = { flat: -4, wobble: -10, smile: 10 }[kind] * k;
  return [
    { x: m.x - w, y: m.y - bend * 0.8 },
    { x: m.x, y: m.y + bend * 0.8 },
    { x: m.x + w, y: m.y - bend * 0.8 },
  ];
}
