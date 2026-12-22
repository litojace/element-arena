// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./cragmuff.m4a";

export const CRAGMUFF_SHEET = {
  url,
  clips: {
    "charge-warn": { at: 0.0900, length: 1.5354, db: -10.9 },
    "charge-back-warn": { at: 1.7154, length: 0.9284, db: -10.4 },
    "volley-warn": { at: 2.7338, length: 1.3464, db: -19.4 },
    "slam-warn": { at: 4.1702, length: 1.2495, db: -5.2 },
    "debris-warn": { at: 5.5097, length: 1.3799, db: -8.8 },
    "eruption-warn": { at: 6.9796, length: 1.2497, db: -12.1 },
    "eruption-next-warn": { at: 8.3193, length: 0.7494, db: -12.1 },
    "share-warn": { at: 9.1587, length: 2.9993, db: -7.8 },
    "charge-run": { at: 12.2480, length: 1.3155, db: -13.2 },
    "pillar": { at: 13.6535, length: 0.9970, db: -8.7 },
    "slam-hit": { at: 14.7405, length: 1.1939, db: -9.1 },
    "volley-hit": { at: 16.0245, length: 0.2998, db: -12.1 },
    "debris-hit-1": { at: 16.4143, length: 0.2749, db: -12.5 },
    "debris-hit-2": { at: 16.7793, length: 0.1591, db: -12.0 },
    "debris-hit-3": { at: 17.0283, length: 0.2881, db: -13.5 },
    "eruption-hit-1": { at: 17.4064, length: 0.7424, db: -10.8 },
    "eruption-hit-2": { at: 18.2388, length: 0.6176, db: -9.5 },
    "eruption-hit-3": { at: 18.9464, length: 0.4528, db: -7.8 },
    "share-hit": { at: 19.4892, length: 1.4955, db: -5.6 },
    "ring": { at: 21.0747, length: 1.4628, db: -9.1 },
    "chapter": { at: 22.6275, length: 1.4541, db: -6.2 },
    "beaten": { at: 24.1716, length: 1.8597, db: -9.3 },
  },
} satisfies SoundSheet;
