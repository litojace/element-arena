// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./inkpurr.m4a";

export const INKPURR_SHEET = {
  url,
  clips: {
    "hands-warn": { at: 0.09, length: 1.3916, db: -6.7 },
    "hands-hit": { at: 1.5716, length: 0.9076, db: -5.1 },
    "lunge-warn": { at: 2.5692, length: 1.2, db: -10.2 },
    "snuff-warn": { at: 3.8592, length: 1.3797, db: -11.4 },
    "snuff-quick-warn": { at: 5.3288, length: 0.8296, db: -11.4 },
    "curse-warn": { at: 6.2484, length: 0.9985, db: -7.1 },
    "split-warn": { at: 7.3369, length: 1.1997, db: -5.9 },
    "pulse-warn": { at: 8.6266, length: 1.3996, db: -3.4 },
    "lunge-hit-1": { at: 10.1162, length: 0.2179, db: -5.2 },
    "lunge-hit-2": { at: 10.4241, length: 0.2246, db: -6.3 },
    "lunge-hit-3": { at: 10.7387, length: 0.212, db: -6.8 },
    flip: { at: 11.0407, length: 0.4701, db: -8.0 },
    "snuff-hit": { at: 11.6008, length: 0.3134, db: -6.5 },
    relit: { at: 12.0042, length: 0.5409, db: -7.3 },
    haunted: { at: 12.6351, length: 0.7298, db: -9.2 },
    "split-hit": { at: 13.4549, length: 0.4998, db: -5.3 },
    "copy-1": { at: 14.0447, length: 0.3583, db: -7.9 },
    "copy-2": { at: 14.4929, length: 0.3252, db: -8.3 },
    "copy-3": { at: 14.9082, length: 0.3925, db: -7.7 },
    "pulse-hit": { at: 15.3907, length: 0.7041, db: -4.5 },
    chapter: { at: 16.1849, length: 1.659, db: -7.2 },
    beaten: { at: 17.9339, length: 2.2102, db: -5.6 },
    "night-warn": { at: 20.2341, length: 1.6999, db: -6.9 },
    "night-hit": { at: 22.024, length: 0.8466, db: -5.1 },
    "pounce-warn": { at: 22.9606, length: 1.1586, db: -4.7 },
    "pounce-hit-1": { at: 24.2092, length: 0.4976, db: -5.4 },
    "pounce-hit-2": { at: 24.7968, length: 0.4327, db: -5.5 },
    "pounce-hit-3": { at: 25.3195, length: 0.5654, db: -6.0 },
  },
} satisfies SoundSheet;
