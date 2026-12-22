// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./snoozaku.m4a";

export const SNOOZAKU_SHEET = {
  url,
  clips: {
    "lullaby-warn": { at: 0.0900, length: 1.0993, db: -5.1 },
    "trunk-warn": { at: 1.2793, length: 1.2814, db: -10.0 },
    "bubbles-warn": { at: 2.6507, length: 0.8879, db: -7.6 },
    "stars-warn": { at: 3.6286, length: 1.3997, db: -10.1 },
    "snore-warn": { at: 5.1183, length: 3.7474, db: -4.2 },
    "ring-1": { at: 8.9557, length: 0.4151, db: -4.5 },
    "ring-2": { at: 9.4607, length: 0.4144, db: -5.8 },
    "ring-3": { at: 9.9652, length: 0.4151, db: -4.1 },
    "trunk-hit": { at: 10.4703, length: 0.8409, db: -6.2 },
    "stars-hit": { at: 11.4012, length: 0.6306, db: -8.9 },
    "pop-1": { at: 12.1218, length: 0.0700, db: -12.5 },
    "pop-2": { at: 12.2818, length: 0.1353, db: -9.4 },
    "pop-3": { at: 12.5071, length: 0.0614, db: -8.8 },
    "dream": { at: 12.6585, length: 0.9116, db: -7.0 },
    "step-1": { at: 13.6602, length: 0.5442, db: -2.8 },
    "step-2": { at: 14.2944, length: 0.5449, db: -3.0 },
    "step-3": { at: 14.9293, length: 0.5442, db: -4.2 },
    "step-4": { at: 15.5635, length: 0.5445, db: -4.1 },
    "step-5": { at: 16.1980, length: 0.5442, db: -5.4 },
    "step-6": { at: 16.8322, length: 0.5443, db: -6.0 },
    "nightmare": { at: 17.4665, length: 1.0518, db: -5.0 },
    "chapter": { at: 18.6084, length: 1.6353, db: -7.4 },
    "beaten": { at: 20.3337, length: 2.1447, db: -6.1 },
  },
} satisfies SoundSheet;
