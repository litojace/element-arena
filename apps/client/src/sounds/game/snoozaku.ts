// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./snoozaku.m4a";

export const SNOOZAKU_SHEET = {
  url,
  clips: {
    "lullaby-warn": { at: 0.09, length: 1.0998, db: -4.8 },
    "trunk-warn": { at: 1.2798, length: 1.2798, db: -14.2 },
    "bubbles-warn": { at: 2.6496, length: 0.8894, db: -6.4 },
    "stars-warn": { at: 3.629, length: 1.3997, db: -10.1 },
    "snore-warn": { at: 5.1187, length: 3.6299, db: -11.3 },
    "ring-1": { at: 8.8386, length: 0.4151, db: -4.2 },
    "ring-2": { at: 9.3437, length: 0.4144, db: -5.7 },
    "ring-3": { at: 9.8481, length: 0.4151, db: -4.0 },
    "trunk-hit": { at: 10.3533, length: 0.8408, db: -6.4 },
    "stars-hit": { at: 11.2841, length: 0.6306, db: -8.9 },
    "pop-1": { at: 12.0047, length: 0.07, db: -12.5 },
    "pop-2": { at: 12.1647, length: 0.1353, db: -9.4 },
    "pop-3": { at: 12.39, length: 0.0614, db: -8.8 },
    dream: { at: 12.5414, length: 0.9116, db: -7.0 },
    "step-1": { at: 13.543, length: 0.5442, db: -2.8 },
    "step-2": { at: 14.1772, length: 0.5449, db: -3.0 },
    "step-3": { at: 14.8122, length: 0.5442, db: -4.2 },
    "step-4": { at: 15.4464, length: 0.5445, db: -4.1 },
    "step-5": { at: 16.0809, length: 0.5442, db: -5.4 },
    "step-6": { at: 16.7151, length: 0.5443, db: -6.0 },
    nightmare: { at: 17.3494, length: 1.0518, db: -5.0 },
    chapter: { at: 18.4912, length: 1.6353, db: -7.4 },
    beaten: { at: 20.2166, length: 2.1447, db: -6.1 },
    "tide-warn": { at: 22.4512, length: 3.3998, db: -6.4 },
    "tide-hit": { at: 25.941, length: 0.8922, db: -4.5 },
  },
} satisfies SoundSheet;
