// How each boss holds itself for its poster, told to the battle's own rig
// (cut.ts), and which of its parts give light: the painter leaves those bright
// where the rest takes the scene's light.
import type { CutOrder } from "../boss-redesign/page/cut-boss";

export interface PosterPose extends CutOrder {
  /** The names of its parts that shine by themselves. */
  shines: string;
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
  prismell: {
    boss: "prismatail",
    design: "2.0",
    finer: FINER,
    shines: "^heart",
    shown: "_1(_|$)|^heart",
    cue: { turn: 35, clock: 0.4, reduced: false },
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
};
