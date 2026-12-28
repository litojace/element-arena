// The plug's and the socket's solids, in the units the owner's chosen sheet
// was drawn in (docs/bosses-own-design/storm-twins-1.webp): y up from the
// floor, z to its front. `standing` lays them on the rig.
import type { Ctx } from "../kit/brush";
import { clamp } from "../kit/color";
import { DEG, vec, viewAt, type Pt, type Vec } from "../kit/view";
import type { Pre } from "../twins/shape";
import { ball, both, box, plate, rounded, type Field } from "./field";

/** A sheet's unit on the rig: as large on the court as the sheet showed them. */
export const SIZE = 0.626;
/** The height in the sheet that is the rig's own middle: its face clear of its core. */
const MIDDLE: Record<Pre, number> = { fz: 126, ck: 121 };
/** Draw in the sheet's units, about the middle of the bell. */
export function standing(ctx: Ctx, pre: Pre) {
  ctx.scale(SIZE, SIZE);
  ctx.translate(0, -FRONT.at(vec(0, MIDDLE[pre], 0)).y);
}
/** Where a point on the sheet's screen is on the rig, from the bell's middle. */
export const onRig = (pre: Pre, { x, y }: Pt): Pt => ({
  x: x * SIZE,
  y: (y - FRONT.at(vec(0, MIDDLE[pre], 0)).y) * SIZE,
});

export const FRONT = viewAt(0, 0);
/** Side on, a thing with a front stays a little turned to us, or it is a line. */
const PROFILE = 64;
const viewsAt = (...degrees: number[]) =>
  degrees.map((deg, i) => viewAt(deg * DEG, i));
/** Front, three-quarter and side: a face turns a little less than its body. */
export const FACE_VIEWS = viewsAt(0, 38, 60);
/** Prongs look the same from behind; an outlet has a back of its own. */
export const CAP_VIEWS: Record<Pre, ReturnType<typeof viewsAt>> = {
  fz: viewsAt(0, 42, PROFILE),
  ck: viewsAt(0, 45, PROFILE, 135, 180),
};

export interface Bell {
  /** Where its sides start to close, its top, and how wide it is. */
  waist: number;
  crown: number;
  wide: number;
  /** Its hem: how low, in how many scallops, how deep, how far it flares. */
  foot: number;
  lobes: number;
  scallop: number;
  flare: number;
}
export const BELLS: Record<Pre, Bell> = {
  fz: {
    waist: 142,
    crown: 184,
    wide: 57,
    foot: 101,
    lobes: 11,
    scallop: 9,
    flare: 8,
  },
  ck: {
    waist: 130,
    crown: 178,
    wide: 60,
    foot: 99,
    lobes: 9,
    scallop: 12,
    flare: 7,
  },
};
/** 1 in the middle of a scallop, 0 between two. */
const lobeAt = ({ lobes }: Bell, x: number, z: number) =>
  Math.abs(Math.cos((Math.atan2(x, z) * lobes) / 2));
/** How low the hem hangs at a point round the bell. */
const hemAt = (b: Bell, x: number, z: number) =>
  b.foot - b.scallop * lobeAt(b, x, z) ** 0.7;
export function bellField(pre: Pre): Field {
  const b = BELLS[pre],
    dome = ball(vec(0, b.waist, 0), vec(b.wide, b.crown - b.waist, b.wide));
  return (x, y, z) => {
    const low = clamp((b.waist - y) / (b.waist - b.foot));
    return (
      rounded(
        dome(x, Math.max(y, b.waist), z) -
          b.flare * low * low -
          3.4 * lobeAt(b, x, z) * low,
        hemAt(b, x, z) - y,
        12,
      ) * 0.8
    );
  };
}
/** How far over the hem a point of the bell is, and how near a scallop's middle. */
export function overHem(pre: Pre, { x, y, z }: Vec) {
  const b = BELLS[pre];
  return { above: y - hemAt(b, x, z), lobe: lobeAt(b, x, z) };
}
/** Half the bell's width at a height. */
export function halfAt(pre: Pre, y: number) {
  const { waist, crown, wide, foot, flare } = BELLS[pre];
  if (y > waist)
    return (
      wide * Math.sqrt(Math.max(0, 1 - ((y - waist) / (crown - waist)) ** 2))
    );
  const low = clamp((waist - y) / (waist - foot));
  return wide + (flare + 1.7) * low * low;
}

export const COLLAR_MIDDLE = vec(0, 180, 0);
/** Fizz's collar, and the two flat blades that stand in it. */
export const COLLAR = plate(COLLAR_MIDDLE, 45, 7, 0);
export const PRONG = { x: 23, y: 204, half: 25, wide: 6.4, hole: 217 };
/** The collar seen from under: Fizz is head down when its prongs are in. */
export const UNDER = viewAt(0, 0, -14 * DEG);
/** The top of the collar: a blade shows from there up. */
export const COLLAR_TOP = 187;
export const PRONGS: Field = both(
  ...([-1, 1].map((side) =>
    box(
      vec(PRONG.x * side, PRONG.y, 0),
      vec(PRONG.wide, PRONG.half - 2.4, 2.4),
      2.4,
    ),
  ) as [Field, Field]),
);
/**
 * Crackle's outlet in each of its views. It is tipped to its front like a hat
 * pushed down, so its slots look at us; from the side and behind it sits
 * flatter, or its low edge would hang out past the crown.
 */
export const OUTLETS = [0.62, 0.52, 0.4, 0.2, 0.2].map((tip, v) =>
  plate(vec(0, v ? 186 : 188, v ? 0 : 2), 53, 11, tip),
);

/** A place on a twin's face: `side` round from its middle, `y` up. */
export interface FaceSpot extends Pt {
  /** How much of its own width shows here. */
  wide: number;
  /** 1 square to us, 0 at the bell's edge. */
  facing: number;
}
export function onFace(
  pre: Pre,
  view: number,
  side: number,
  y: number,
): FaceSpot {
  const r = halfAt(pre, y) + 1,
    a = Math.asin(clamp(side / r, -1, 1)),
    turned = a + FACE_VIEWS[view].yaw,
    // Its height is its own in every view, so the face keeps its lines.
    front = FRONT.at(vec(0, y, Math.cos(a) * r));
  return {
    x: Math.sin(turned) * r,
    y: front.y,
    facing: Math.cos(turned),
    wide: clamp(Math.cos(turned) * 1.06, 0.3, 1),
  };
}
/** How far the face slides across, turned this much from a view's own angle. */
export const slideOf = (view: number, yaw: number) =>
  33 * (Math.sin(yaw) - Math.sin(view * 45 * DEG));

/** Where its cap throws a bolt from: between the prongs' tips, out of the slots. */
export const ZAP: Record<Pre, Vec> = {
  fz: vec(0, 226, 0),
  ck: vec(0, 198, 9),
};
