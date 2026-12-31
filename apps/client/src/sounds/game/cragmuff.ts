// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./cragmuff.m4a";

export const CRAGMUFF_SHEET = {
  url,
  clips: {
    "charge-warn": { at: 0.09, length: 1.5354, db: -12.7 },
    "charge-back-warn": { at: 1.7154, length: 0.9284, db: -13.0 },
    "volley-warn": { at: 2.7338, length: 1.3476, db: -20.4 },
    "slam-warn": { at: 4.1714, length: 1.2489, db: -9.2 },
    "debris-warn": { at: 5.5104, length: 1.3798, db: -10.3 },
    "eruption-warn": { at: 6.9801, length: 1.2496, db: -12.1 },
    "eruption-next-warn": { at: 8.3197, length: 0.7492, db: -12.1 },
    "share-warn": { at: 9.1589, length: 2.9981, db: -7.9 },
    "charge-run": { at: 12.2471, length: 1.3155, db: -13.2 },
    pillar: { at: 13.6525, length: 0.997, db: -8.7 },
    "slam-hit": { at: 14.7395, length: 1.1939, db: -9.1 },
    "volley-hit": { at: 16.0235, length: 0.2998, db: -12.1 },
    "debris-hit-1": { at: 16.4133, length: 0.2749, db: -12.5 },
    "debris-hit-2": { at: 16.7783, length: 0.1591, db: -12.0 },
    "debris-hit-3": { at: 17.0273, length: 0.2881, db: -13.5 },
    "eruption-hit-1": { at: 17.4054, length: 0.7424, db: -10.8 },
    "eruption-hit-2": { at: 18.2378, length: 0.6176, db: -9.5 },
    "eruption-hit-3": { at: 18.9454, length: 0.4528, db: -7.8 },
    "share-hit": { at: 19.4882, length: 1.4955, db: -5.6 },
    ring: { at: 21.0737, length: 1.4628, db: -9.1 },
    chapter: { at: 22.6265, length: 1.4541, db: -6.2 },
    beaten: { at: 24.1706, length: 1.8597, db: -9.3 },
    "twin-warn": { at: 26.1203, length: 1.2494, db: -7.1 },
    "fissure-hit": { at: 27.4597, length: 1.2821, db: -9.5 },
  },
} satisfies SoundSheet;
