/**
 * Cragmuff's skeleton: where each painted piece hangs in each of the five
 * drawn views. boss-cragmuff.ts poses any build; today's comes from the art
 * it was measured with, a redesign brings its own (boss-redesign/).
 */
import {
  ATT,
  EYEP,
  HEAD_Y,
  HORNC,
  LEG_L,
  LODGEDP,
  PITCH_SCREEN,
  REAR_A,
} from "../../boss-cragmuff-art";

import type { CragmuffTemper } from "./temper";

type Pt = { x: number; y: number };
type Hung = Pt & { z: number };
export type CragmuffAnchor =
  "FL" | "FR" | "BL" | "BR" | "head" | "headR" | "gem" | "gemR" | "body";

/** A loose piece (a topknot, a tail) that trails the part it hangs from. */
export interface CragmuffJoint {
  key: string;
  /** Its piece in a view and chapter, or null where it is not seen. */
  piece(view: number, phase: number): string | null;
  on: "head" | "body";
  /** Where it hangs in each view, from the head's middle or the floor point. */
  at: Pt[];
  /** Where it hangs while the boss is up on its hind legs, if that differs. */
  atRear?: Pt[];
  /** Drawn before the part it hangs from in these views, else after it. */
  behind: boolean[];
  /** Between the head and the horns in front of it, in these views. */
  amid?: boolean[];
  /** How far it swings at rest and with the pose (radians). */
  sway: number;
  give: number;
}
export interface CragmuffBuild {
  /**
   * It wears a crown (`crown_<view>_<chapter>`) that breaks as it gets angrier,
   * and no crest. Rearing, what breaks out of its wool is a picture of its own
   * (`overR_<view>_<chapter>`).
   */
  crowned?: boolean;
  /** Per view. */
  anchors: Record<CragmuffAnchor, Hung>[];
  /** The head's height on screen: the same in every view. */
  headY: number;
  legLength: number;
  rearAngle: number;
  /** How much a nose-up turn shows in each view. */
  pitch: number[];
  /** Stones stuck in the fleece: which one, where, and how it faces us. */
  lodged: { n: number; q: Pt; c: number }[][];
  /** The horns' glow, per view, side and phase. */
  hornGlow: Pt[][][];
  /** Up on its hind legs, its two front hooves, per view. */
  fists?: [Pt, Pt][];
  /** From behind, where the light on its chest comes out past it, standing and reared, per view. */
  shine?: ({ stood: Pt; reared: Pt } | undefined)[];
  /** The eyes from the head's middle (front, ¾, side). */
  eyes: Pt[][];
  joints: CragmuffJoint[];
  /**
   * Its crystals have a dark piece (`overd`, `crestd`) that the lit one fades
   * off in defeat; without, the lit one only turns fainter.
   */
  darkens?: boolean;
  /** How it grows angrier by chapter (none: it looks the same in all three). */
  temper?: CragmuffTemper;
  /** Its page has its shade on the floor: today's ovals are left out. */
  shade?: boolean;
  /** Its ring of dizzy stars: how far over the head's middle, how wide. */
  dizzy: { up: number; wide: number };
}

export const TODAY: CragmuffBuild = {
  anchors: ATT as unknown as CragmuffBuild["anchors"],
  headY: HEAD_Y,
  legLength: LEG_L,
  rearAngle: REAR_A,
  pitch: PITCH_SCREEN,
  lodged: LODGEDP,
  hornGlow: HORNC,
  eyes: EYEP,
  joints: [],
  dizzy: { up: 44, wide: 34 },
};
