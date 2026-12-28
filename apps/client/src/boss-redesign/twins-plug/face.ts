// The twins' faces, as the owner chose them: Fizz all eyes, brows up and one
// fang out, can't wait; Crackle half asleep on its feet, looking away, has had
// enough. Three tempers each, and what a fight does to them.
import { ribbon, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt } from "../kit/view";
import type { Pre } from "../twins/shape";
import { openEye, shutEye, type OpenLook, type ShutLook } from "./eye";
import { paintMouth, type MouthShape } from "./mouth";
import { INKS } from "./palette";
import { onFace, SIZE, standing } from "./shape";

type Box = [number, number, number, number];
export const EYES_BOX: Box = [-44, -46, 44, 24];
export const MOUTH_BOX: Box = [-44, -6, 44, 42];

/** Where its features are on the bell, in the sheet's units. */
export const FACE: Record<
  Pre,
  {
    eye: { side: number; y: number; w: number; h: number };
    /** Its brow over its eye, and its cheek. */
    brow: { side: number; y: number };
    cheek: { side: number; y: number; strong: number };
    mouth: { y: number };
  }
> = {
  fz: {
    eye: { side: 22, y: 139, w: 15.5, h: 17.5 },
    brow: { side: 22, y: 163 },
    cheek: { side: 41, y: 120, strong: 0.55 },
    mouth: { y: 115 },
  },
  ck: {
    eye: { side: 22, y: 125, w: 15.5, h: 16 },
    brow: { side: 22, y: 146 },
    cheek: { side: 42, y: 110, strong: 0.45 },
    mouth: { y: 105 },
  },
};

interface Expression {
  eye: OpenLook | ShutLook;
  /** Its inner end: above zero high (eager), below it low (cross); and lifted. */
  brow: [cross: number, up: number];
}
const EXPRESSIONS = {
  fz: {
    idle: { eye: { look: { x: 0.35, y: -0.1 } }, brow: [0.2, 0] },
    glare: { eye: { lid: 0.24, slant: 0.26, pupil: 0.5 }, brow: [-0.42, 0] },
    wide: { eye: { pupil: 0.36, big: 1.1 }, brow: [0.36, 5] },
    hurt: { eye: "squeezed", brow: [0.3, -2] },
    dizzy: { eye: "dizzy", brow: [0.34, 2] },
    closed: { eye: "closed", brow: [0.16, -5] },
    annoyed: { eye: { lid: 0.3, slant: 0.12 }, brow: [-0.22, -1] },
    furious: { eye: { lid: 0.2, slant: 0.42, lit: true }, brow: [-0.52, 1] },
  },
  ck: {
    idle: {
      eye: { lid: 0.46, slant: 0.12, look: { x: 0.6, y: 0.1 } },
      brow: [-0.36, 0],
    },
    glare: { eye: { lid: 0.34, slant: 0.34, pupil: 0.5 }, brow: [-0.5, 0] },
    wide: { eye: { pupil: 0.36, big: 1.06 }, brow: [0.24, 2] },
    hurt: { eye: "squeezed", brow: [-0.2, -2] },
    dizzy: { eye: "dizzy", brow: [0.24, 1] },
    closed: { eye: "closed", brow: [-0.12, -4] },
    annoyed: { eye: { lid: 0.4, slant: 0.3 }, brow: [-0.5, 0] },
    furious: { eye: { lid: 0.22, slant: 0.5, lit: true }, brow: [-0.62, 1] },
  },
} satisfies Record<Pre, Record<string, Expression>>;
export type EyesName = keyof (typeof EXPRESSIONS)["fz"];
export const EYES_NAMES = Object.keys(EXPRESSIONS.fz) as EyesName[];

/** Past the bell's edge a feature isn't drawn. */
const GONE = 0.18;
export function paintEyes(ctx: Ctx, pre: Pre, view: number, name: EyesName) {
  const { eye: look, brow }: Expression = EXPRESSIONS[pre][name],
    { eye, brow: over, cheek } = FACE[pre],
    { line: ink, eyes, blush } = INKS[pre];
  standing(ctx, pre);
  for (const side of [-1, 1]) {
    const warm = onFace(pre, view, cheek.side * side, cheek.y);
    if (warm.facing > GONE)
      wash(
        ctx,
        warm.x,
        warm.y,
        9 * warm.wide,
        6,
        alpha(blush, cheek.strong),
        alpha(blush, 0),
        0,
        0.25,
      );
    const spot = onFace(pre, view, eye.side * side, eye.y);
    if (spot.facing < GONE) continue;
    const at = {
      spot,
      side,
      w: eye.w * spot.wide,
      h: eye.h,
      ink: ink.calm,
    };
    if (typeof look === "string") shutEye(ctx, at, look, eyes);
    else openEye(ctx, at, look, eyes);
    const above = onFace(pre, view, over.side * side, over.y + brow[1]);
    paintBrow(ctx, above, side, above.wide, brow[0], ink.calm);
  }
}
/** A short thick stroke, thickest in its middle. */
function paintBrow(
  ctx: Ctx,
  spot: Pt,
  side: number,
  wide: number,
  cross: number,
  ink: string,
) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.scale(side * wide, 1);
  ctx.rotate(cross);
  ctx.fillStyle = ink;
  ctx.fill(
    ribbon(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 6 - 1;
        return { x: t * 11, y: t * t * 3.4, w: 0.7 + 2 * Math.sqrt(1 - t * t) };
      }),
    ),
  );
  ctx.restore();
}

/** Round in the middle, nothing at the ends. */
const bow = (u: number, p = 0.6) => Math.pow(Math.max(0, 1 - u * u), p);
type Mouths = Record<
  "smile" | "open" | "o" | "grit" | "flat" | "pout" | "snarl" | "roar",
  MouthShape
>;
const SHARED = {
  o: { half: 6, line: (u) => -3 * bow(u, 0.5), gape: (u) => 12 * bow(u, 0.5) },
  grit: {
    half: 12,
    line: (u) => -1 + 2 * u * u,
    gape: (u) => 9 * bow(u, 0.35),
    teeth: "row",
  },
  flat: { half: 9, line: (u) => Math.sin(u * 5) * 2 },
  snarl: {
    half: 17,
    line: (u) => -4 + 8 * u * u,
    gape: (u) => 14 * bow(u, 0.55),
    teeth: "row",
  },
  roar: {
    half: 15,
    line: (u) => -5 + 8 * u * u,
    gape: (u) => 19 * bow(u, 0.5),
    teeth: "row",
  },
} satisfies Partial<Mouths>;
const MOUTHS: Record<Pre, Mouths> = {
  fz: {
    ...SHARED,
    // Its grin, a corner up.
    smile: {
      half: 14,
      line: (u) => 1.5 - 5.5 * u * u - 0.8 * u,
      gape: (u) => 12.5 * bow(u, 0.7),
      teeth: "fang",
    },
    open: {
      half: 15,
      line: (u) => 1 - 5 * u * u,
      gape: (u) => 17 * bow(u, 0.62),
      teeth: "fang",
    },
    pout: { half: 10, line: (u) => -3 + 6 * u * u },
  },
  ck: {
    ...SHARED,
    // What it has for a smile.
    smile: { half: 9, line: (u) => -2 + 4.5 * u * u },
    open: {
      half: 12,
      line: (u) => -3 + 5 * u * u,
      gape: (u) => 13 * bow(u, 0.55),
    },
    pout: { half: 11, line: (u) => -4 + 8 * u * u },
  },
};
export type MouthName = keyof Mouths;
export const MOUTH_NAMES = Object.keys(MOUTHS.fz) as MouthName[];
/** In profile its middle is a little on the near cheek. */
const ASIDE = [0, 0, -13];

export function paintTwinMouth(
  ctx: Ctx,
  pre: Pre,
  view: number,
  name: MouthName,
) {
  const shape = MOUTHS[pre][name],
    { y } = FACE[pre].mouth;
  standing(ctx, pre);
  paintMouth(
    ctx,
    (u, down) => {
      const p = onFace(pre, view, ASIDE[view] + u * shape.half, y);
      return { x: p.x, y: p.y + down };
    },
    shape,
    INKS[pre].mouth,
    INKS[pre].line.calm,
  );
}
/** Half its mouth's width on the rig. */
export const MOUTH_HALF = 14 * SIZE;
