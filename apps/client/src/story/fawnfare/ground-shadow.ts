// The soft shadow under Fawnfare for a pose: under its body, and on under its
// head where its chin lies on the ground; smaller and fainter while every hoof
// is off it.
import type { View } from "./anatomy";
import { LEG_NAMES } from "./legs";
import { clamp01, smooth, type Pose } from "./pose";

/** On the ground, art units from under its middle, as the left view is drawn. */
export interface FawnShadow {
  left: number;
  right: number;
  /** How dark, of its dark standing still. */
  strength: number;
}

/** Its chin this high casts no shadow of its own; this low, a whole one. */
const CHIN = { none: 14, all: 3 };
/** In the air this high, its shadow is at its smallest and faintest. */
const HIGH = 14;
const ALOFT = { size: 0.72, strength: 0.6 };
/** Seen from in front or behind, its head beside the body widens it by this. */
const WIDENS = 1.12;

/** How high its lowest hoof is off the ground. */
const offGround = ({ root, legs }: Pose) =>
  Math.max(0, root.h + Math.min(...LEG_NAMES.map((leg) => legs[leg].h)));

export function shadowUnder(
  view: View,
  pose: Pose,
  /** Standing: its middle and half its width. */
  { at, half }: { at: number; half: number },
  /** Its chin's height, and how far forward its snout is. */
  chin: { h: number; snout: number },
): FawnShadow {
  const low = smooth((CHIN.none - chin.h) / (CHIN.none - CHIN.all));
  const up = smooth(clamp01(offGround(pose) / HIGH));
  const size = 1 + (ALOFT.size - 1) * up;
  const wide = half * size * (view === "left" ? 1 : 1 + (WIDENS - 1) * low);
  const left = at - wide;
  return {
    left: view === "left" ? left + Math.min(0, chin.snout - left) * low : left,
    right: at + wide,
    strength: 1 + (ALOFT.strength - 1) * up,
  };
}
