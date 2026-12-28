// Its form, in the units it was designed in: x its left, y up from the foot of
// its brazier, z the way it faces. A wide paper balloon of twelve gores, open
// at a brass hoop below, and under that an iron brazier on three chains.
import { clamp } from "../kit/color";
import { DEG, vec, viewAt, type Pt, type Vec, type View } from "../kit/view";
import type { Field } from "../own-kit/field";

/** The battle's units to one of these, and the floor's height in them on screen. */
export const SIZE = 0.837;
export const FLOOR = 70;
/** It is seen level, as its eyes are; only the brazier is looked down into. */
export const VIEWS: View[] = [0, 45, 90, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i, 0),
);
/** The face turns less than the balloon, so more of it shows. */
const FACE_YAWS = [0, 33 * DEG, 57 * DEG];
export const fromBehind = (view: number) => view > 2;

/** A place of these units on the battle's page. */
export const seated = ({ x, y }: Pt): Pt => ({
  x: x * SIZE,
  y: y * SIZE + FLOOR,
});
export const placeIn = (view: number, p: Vec): Pt => seated(VIEWS[view].at(p));

export const GORES = 12;
/** The gores its face is on are one bright panel, this many either side. */
export const FACE_HALF = 1.5;
/** The heights of its open foot and its closed top. */
export const FOOT = 95;
/** How its paper stands: full of hot air, or slack over its brazier. */
export const FILLS = ["full", "slack"] as const;
export type Fill = (typeof FILLS)[number];
interface Skin {
  top: number;
  /** The widest it is, and how far up that is, 0 its foot to 1 its top. */
  wide: number;
  belly: number;
  /** How far its top leans over to its left. */
  leans: number;
  /** How deep the valleys between its gores are, of its width. */
  valleys: number;
}
export const SKINS: Record<Fill, Skin> = {
  full: { top: 242, wide: 108, belly: 0.5, leans: 0, valleys: 0.055 },
  slack: { top: 228, wide: 113, belly: 0.36, leans: 20, valleys: 0.12 },
};
const NECK = 47;
/** Its paper's radius on a gore's ridge. */
export function ridgeAt(fill: Fill, y: number) {
  const { top, wide, belly } = SKINS[fill],
    t = clamp((y - FOOT) / (top - FOOT));
  if (t < belly)
    return NECK + (wide - NECK) * Math.sin((t / belly) * (Math.PI / 2)) ** 1.1;
  return wide * (1 - ((t - belly) / (1 - belly)) ** 2.35) ** (1 / 2.35);
}
/** Which gore an angle is on, and how far across it, -0.5 to 0.5. */
export function goreAt(angle: number) {
  const turn = (angle * GORES) / (Math.PI * 2),
    gore = Math.round(turn);
  return { turn, gore, off: turn - gore };
}
/** 1 on a gore's ridge, 0 on the seam beside it; its face is one broad gore. */
const puffAt = (angle: number) => {
  const { turn, off } = goreAt(angle);
  return Math.abs(turn) < FACE_HALF
    ? Math.cos((turn / FACE_HALF) * (Math.PI / 2)) ** 0.4
    : Math.cos(off * Math.PI) ** 0.6;
};
const leanAt = (fill: Fill, y: number) => {
  const { top, leans } = SKINS[fill];
  return leans * clamp((y - FOOT) / (top - FOOT)) ** 2;
};
/** How far out its paper is at a height, straight to one side of its axis. */
export function skinAt(fill: Fill, angle: number, y: number) {
  const { top, valleys } = SKINS[fill],
    t = clamp((y - FOOT) / (top - FOOT)),
    // The gores are gathered flat at the hoop and under the cap.
    depth = valleys * Math.sin(t * Math.PI) ** 0.5;
  return ridgeAt(fill, y) * (1 - depth * (1 - puffAt(angle)));
}
/** A slack one hangs in folds round its foot. */
const drape = (fill: Fill, angle: number, y: number) =>
  fill === "slack"
    ? 3.4 *
      Math.sin(angle * 9 + y * 0.05) *
      clamp((y - FOOT) / 12) *
      clamp((190 - y) / 60)
    : 0;
const STEEP = 3;
export const balloonIn = (fill: Fill): Field => {
  const { top } = SKINS[fill];
  return (x, y, z) => {
    const h = clamp(y, FOOT, top - 0.4),
      out = (at: number) => ridgeAt(fill, at),
      // Flat on top, its side would run out for ever: a cap covers that.
      slope = clamp(out(h + 0.5) - out(h - 0.5), -STEEP, STEEP),
      px = x - leanAt(fill, h),
      angle = Math.atan2(px, z);
    return Math.max(
      ((Math.hypot(px, z) - skinAt(fill, angle, h) - drape(fill, angle, h)) /
        Math.sqrt(1 + slope * slope)) *
        0.8,
      FOOT - y,
      y - top,
    );
  };
};
/**
 * Where a point is round the balloon's own, leaning axis, from the middle of
 * its face: the paper's print turns with that, less than the balloon does.
 */
export const angleOf = (view: number, fill: Fill, { x, y, z }: Vec) => {
  const lags = VIEWS[view].yaw - (FACE_YAWS[view] ?? VIEWS[view].yaw),
    a = Math.atan2(x - leanAt(fill, y), z) + lags;
  return Math.atan2(Math.sin(a), Math.cos(a));
};

/** The hoop at its foot: `dips`, how far its near side shows lower. */
export const HOOP = { y: FOOT + 2, r: 49, thick: 6, tall: 7, dips: 8 };

/** Where a feature of the face shows, how squarely, and how wide it looks. */
export interface OnFace extends Pt {
  facing: number;
  wide: number;
}
/** `x`: along the paper from the middle of its face, `y`: its height. */
export function onFace(view: number, x: number, y: number): OnFace {
  const r = ridgeAt("full", y),
    turn = Math.asin(clamp(x / r, -1, 1)) + FACE_YAWS[view];
  return {
    x: Math.sin(turn) * r,
    y: -y,
    facing: Math.cos(turn),
    // Never as thin as it truly is: a sliver of an eye reads as a mark.
    wide: Math.max(0.62, Math.cos(turn)) / Math.cos(Math.asin(x / r)),
  };
}
export const EYE = { x: 35, y: 166, w: 21, h: 24.5 };
export const MOUTH = { x: 1, y: 133 };
export const CHEEK = { x: 58, y: 138 };

/** Its heart clasps the hoop in front. */
export const CHARM = vec(0, FOOT, HOOP.r + 5);

/** Its brazier: the middle of its rim over its foot, and how wide the rim is. */
export const BOWL = { rim: 45, r: 56 };
/** From the hoop's middle to the rim's, with the chains pulled straight. */
export const CHAIN_LONG = HOOP.y - BOWL.rim;
/** Round it, in degrees from its face to its left, the chains it hangs on. */
export const CHAINS = [-64, 64, 180];
