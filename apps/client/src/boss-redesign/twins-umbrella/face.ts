// The umbrellas' faces, on the panel in front: Fizz all eyes and grin, Crackle
// half asleep under a heavy brow, has had enough. Eyes and mouth are pieces of
// their own, each drawn about its own place on the cloth.
import type { Ctx } from "../kit/brush";
import { clamp } from "../kit/color";
import type { Look } from "../kit/eye";
import { viewAt, type Pt } from "../kit/view";
import { bendOn } from "../sculpt/laid";
import type { Pre } from "../twins/shape";
import {
  EYES,
  eyesIn,
  eyesSpan,
  faceAt,
  onCanopy,
  paintEye,
  roomOn,
  spotOn,
  type Shut,
} from "./eyes";
import { lips, openMouth, type Lips, type OpenMouth } from "./mouth";
import { COLORS, eyeColors, type Mood } from "./palette";
import { CANOPIES, onCloth, standing, type Hold } from "./shape";

/** The views a face shows in: front, three-quarter and side. */
export const FACE_VIEWS = [0, 1, 2];
interface Plan {
  /** Heights on the cloth. */
  eyes: number;
  mouth: number;
  /** Its size there, of its own. */
  size: number;
}
/** Where its face is, however it holds its cloth. */
export const PLANS: Record<Pre, Record<Hold, Plan>> = {
  fz: {
    own: { eyes: 156, mouth: 129, size: 1 },
    open: { eyes: 164, mouth: 142, size: 0.82 },
    folded: { eyes: 128, mouth: 106, size: 0.74 },
    blown: { eyes: 174, mouth: 150, size: 0.86 },
  },
  ck: {
    own: { eyes: 126, mouth: 100, size: 1 },
    open: { eyes: 136, mouth: 109, size: 1 },
    folded: { eyes: 128, mouth: 105, size: 0.8 },
    blown: { eyes: 178, mouth: 153, size: 0.88 },
  },
};
interface Expression {
  eye: Look | Shut;
  /** How far its brow's inner end comes down (none: no brow), and in what temper. */
  brow?: number;
  mood?: Mood;
}
export const EXPRESSIONS = {
  fz: {
    idle: { eye: { lid: 0, tilt: -0.1, pupil: 0.9 } },
    glare: { eye: { lid: 0.12, tilt: 0.3, pupil: 0.7 }, brow: 5 },
    wide: { eye: { lid: 0, tilt: -0.14, pupil: 0.62 }, brow: -5 },
    hurt: { eye: "squeezed", brow: -4 },
    dizzy: { eye: "dizzy" },
    closed: { eye: "closed" },
    annoyed: {
      eye: { lid: 0.16, tilt: 0.26, pupil: 0.84 },
      brow: 5,
      mood: "cross",
    },
    furious: {
      eye: { lid: 0.08, tilt: 0.42, pupil: 0.72 },
      brow: 7,
      mood: "storm",
    },
    sad: { eye: { lid: 0.1, tilt: -0.5, tear: true } },
  },
  ck: {
    idle: { eye: { lid: 0.46, tilt: 0.16, glance: 0.3 }, brow: 3 },
    glare: { eye: { lid: 0.32, tilt: 0.36, pupil: 0.8 }, brow: 7 },
    wide: { eye: { lid: 0.04, tilt: 0, pupil: 0.6 }, brow: -3 },
    hurt: { eye: "squeezed", brow: 4 },
    dizzy: { eye: "dizzy" },
    closed: { eye: "closed", brow: 1 },
    annoyed: {
      eye: { lid: 0.36, tilt: 0.42, glance: 0.12 },
      brow: 8,
      mood: "cross",
    },
    furious: {
      eye: { lid: 0.16, tilt: 0.6, pupil: 0.72 },
      brow: 10,
      mood: "storm",
    },
    sad: { eye: { lid: 0.62, tilt: -0.1, glance: 0.5 }, brow: 0 },
  },
} satisfies Record<Pre, Record<string, Expression>>;
export type EyesName = keyof (typeof EXPRESSIONS)["fz"];
export const EYES_NAMES = Object.keys(EXPRESSIONS.fz) as EyesName[];

export function paintEyes(ctx: Ctx, pre: Pre, view: number, name: EyesName) {
  const { eye, brow, mood = "calm" }: Expression = EXPRESSIONS[pre][name],
    { pen, blush } = COLORS[pre],
    y = PLANS[pre].own.eyes,
    paints = { colors: eyeColors(pre, mood), blush, pen };
  standing(ctx, faceAt(pre, view, y));
  for (const placed of eyesIn(pre, view, y))
    paintEye(ctx, placed, eye, paints, brow);
}

type Mouth = OpenMouth | Lips;
type Mouths = Record<
  "smile" | "open" | "o" | "grit" | "flat" | "pout" | "snarl" | "roar",
  Mouth
>;
const SHARED = {
  o: { w: 8, h: 10, corners: 0 },
} satisfies Partial<Mouths>;
export const MOUTHS: Record<Pre, Mouths> = {
  fz: {
    ...SHARED,
    smile: { w: 19, h: 13, corners: 5 },
    open: { w: 20, h: 14, corners: 5 },
    grit: { w: 20, h: 9, corners: 2, teeth: 12 },
    flat: { half: 15, bend: 3 },
    pout: { half: 15, bend: -7 },
    snarl: { w: 21, h: 12, corners: 5, teeth: 5 },
    roar: { w: 20, h: 14.5, corners: 5, teeth: 5 },
  },
  ck: {
    ...SHARED,
    // What he has for a smile.
    smile: { half: 15, bend: -3 },
    open: { w: 18, h: 14, corners: -3 },
    grit: { w: 19, h: 9, corners: -2, teeth: 12 },
    flat: { half: 15, bend: -3 },
    pout: { half: 15, bend: -8 },
    snarl: { w: 22, h: 12, corners: -4, teeth: 6 },
    roar: { w: 21, h: 17, corners: -4, teeth: 6 },
  },
};
export type MouthName = keyof Mouths;
export const MOUTH_NAMES = Object.keys(MOUTHS.fz) as MouthName[];

export function paintMouth(ctx: Ctx, pre: Pre, view: number, name: MouthName) {
  const mouth = MOUTHS[pre][name],
    { mouth: y } = PLANS[pre].own,
    at = faceAt(pre, view, y),
    bend = view ? bendOn(onCanopy[pre], view, spotOn(pre, 0, 0, y)) : undefined;
  standing(ctx, at);
  if ("half" in mouth) lips(ctx, at, mouth, COLORS[pre].pen, bend);
  else openMouth(ctx, at, mouth, COLORS[pre].mouth, bend);
}
/** Where the middle of its face is at a height, turned by `yaw`: on the sheet's screen. */
export function faceSpot(pre: Pre, hold: Hold, yaw: number, y: number): Pt {
  const { x, y: up } = viewAt(yaw).at(onCloth(CANOPIES[pre][hold], 0, y));
  return { x, y: up };
}

/**
 * Where its eyes' middle is on the sheet's screen, brought in from `x` so all
 * of them is on the cloth it holds, and how much narrower they are to fit.
 */
export function eyesOnCloth(
  pre: Pre,
  hold: Hold,
  view: number,
  x: number,
  way: number,
  squash: number,
) {
  const { eyes: y, size } = PLANS[pre][hold],
    // They keep their width while the cloth gives.
    across = size / squash,
    room = roomOn(pre, hold, {
      y,
      up: EYES[pre].h * size,
      turned: view > 0,
    }),
    { left, right } = eyesSpan(pre, view, PLANS[pre].own.eyes),
    thin = Math.min(1, (2 * room) / ((left + right) * across)),
    [low, high] = (way > 0 ? [left, right] : [right, left]).map(
      (reached) => reached * across * thin,
    );
  return { x: clamp(x, low - room, room - high), thin };
}
