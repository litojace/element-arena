// How each boss holds itself for its poster, told to the battle's own rig
// (cut.ts), and which of its parts give light: the painter leaves those bright
// where the rest takes the scene's light.
import type { CutOrder } from "../boss-redesign/page/cut-boss";
import type { HeldTwin } from "./page/hold-twin";

export interface PosterPose extends Omit<CutOrder, "reshape"> {
  /** The names of its parts that shine by themselves. */
  shines: string;
  /** A Storm Twin only: where its cords, its face and its cap go. */
  held?: HeldTwin;
  /** Prismell only: how far down on its foot the poster looks, in degrees. */
  seen?: number;
}
/** 7 times the battle's size: larger than any poster shows a boss. */
const FINER = 2.4;
const TWINS = {
  boss: "storm-twins",
  design: "2.0",
  finer: FINER,
  shines: "^(veins|zap)",
} as const;
/** The breath before Twin Rush: brows down, teeth set, cords drawn in. */
const ABOUT_TO_RUSH = { windKind: "twin-rush", windup: 0.9 };

export const POSES: Record<string, PosterPose> = {
  cragmuff: {
    boss: "grumblecrag",
    design: "2.0",
    finer: FINER,
    shines: "^gem",
    shown:
      "^(body|legs4|leg|head|tuft|flap|ear[A-Z]?)_1(_|$)|^(horn\\w*|crown)_1_1$|^eyes_1_idle|^mouth_1_pout|^gem|^rock",
    unseen: 0.04,
    cue: { turn: 35, clock: 0.6, reduced: true },
  },
  prismell: {
    boss: "prismatail",
    design: "2.0",
    finer: FINER,
    shines: "^heart",
    shown: "_1(_|$)|^heart",
    cue: { turn: 35, clock: 0.4, reduced: false },
    seen: 9,
  },
  lumiwick: {
    boss: "emberwing",
    design: "2.0",
    finer: FINER,
    shines: "^(hair|lock|heart)",
    shown: "^(paper|hair|eyes|mouth|inside)_1_|^inside_1|^arm_|^heart|^tassel",
    // The beat where its hair lies cleanest, a lock still standing behind the comb.
    cue: { turn: 35, clock: 0.16, reduced: false },
  },
  fizz: { ...TWINS, cue: { twin: 0, turn: 30, clock: 1, ...ABOUT_TO_RUSH } },
  crackle: {
    ...TWINS,
    cue: { twin: 1, turn: -30, clock: 1, ...ABOUT_TO_RUSH },
  },
  // Version B: Fizz charges in off one leg, Crackle digs its front feet in.
  "fizz-arch": {
    ...TWINS,
    cue: { twin: 0, turn: 24, clock: 1 },
    held: {
      leans: 48,
      cords: [
        [-128, -10],
        [12, -14],
        [142, 10],
        [118, 8],
      ],
      face: { turn: 14, roll: -14, tip: 12 },
      look: { look: "glare", mouth: "open" },
      cap: 8,
    },
  },
  "crackle-arch": {
    ...TWINS,
    cue: { twin: 1, turn: -24, clock: 1 },
    held: {
      leans: -46,
      cords: [
        [122, -10],
        [-42, 0],
        [66, 8],
        [38, 8],
      ],
      face: { turn: -14, roll: 14, tip: 20 },
      look: { look: "annoyed", mouth: "pout" },
      cap: -12,
    },
  },
  // The same two for the tall picture: more upright, so the arch is narrow.
  "fizz-steep": {
    ...TWINS,
    cue: { twin: 0, turn: 24, clock: 1 },
    held: {
      leans: 30,
      cords: [
        [-118, -10],
        [52, -14],
        [130, 10],
        [112, 8],
      ],
      face: { turn: 14, roll: -8, tip: 12 },
      look: { look: "glare", mouth: "open" },
      cap: 14,
    },
  },
  "crackle-steep": {
    ...TWINS,
    cue: { twin: 1, turn: -24, clock: 1 },
    held: {
      leans: -28,
      cords: [
        [112, -10],
        [-66, 0],
        [78, 8],
        [54, 8],
      ],
      face: { turn: -14, roll: 8, tip: 20 },
      look: { look: "annoyed", mouth: "pout" },
      cap: -16,
    },
  },
};
