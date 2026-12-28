// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./lumiwick.m4a";

export const LUMIWICK_SHEET = {
  url,
  clips: {
    "dive-warn": { at: 0.09, length: 1.5493, db: -11.1 },
    "dive-hit": { at: 1.7293, length: 0.9178, db: -6.6 },
    "dive-short-warn": { at: 2.7371, length: 1.0496, db: -9.2 },
    "rain-warn": { at: 3.8768, length: 1.1897, db: -7.9 },
    "gust-warn": { at: 5.1564, length: 1.0871, db: -9.0 },
    "ring-warn": { at: 6.3336, length: 0.9995, db: -1.1 },
    "scorch-warn": { at: 7.423, length: 1.2292, db: -7.1 },
    "fuse-warn": { at: 8.7422, length: 2.6386, db: -11.0 },
    "ember-1": { at: 11.4708, length: 0.3827, db: -7.3 },
    "ember-2": { at: 11.9435, length: 0.3532, db: -7.2 },
    "ember-3": { at: 12.3867, length: 0.328, db: -7.6 },
    "gust-hit": { at: 12.8047, length: 1.0176, db: -9.7 },
    "ring-hit": { at: 13.9122, length: 0.6839, db: -7.8 },
    "scorch-hit": { at: 14.6861, length: 0.9179, db: -5.4 },
    "fuse-hit": { at: 15.6941, length: 0.8304, db: -6.8 },
    takeoff: { at: 16.6144, length: 0.6312, db: -9.8 },
    "lit-1": { at: 17.3356, length: 0.5751, db: -3.7 },
    "lit-2": { at: 18.0007, length: 0.5749, db: -4.6 },
    "lit-3": { at: 18.6656, length: 0.5749, db: -5.3 },
    "burnt-out": { at: 19.3306, length: 0.3546, db: -5.7 },
    chapter: { at: 19.7752, length: 1.4194, db: -7.0 },
    beaten: { at: 21.2846, length: 2.1889, db: -5.8 },
    "gale-warn": { at: 23.5635, length: 1.5191, db: -9.1 },
    "gale-hit": { at: 25.1726, length: 0.3946, db: -8.0 },
    wicks: { at: 25.6572, length: 1.0738, db: -6.8 },
  },
} satisfies SoundSheet;
