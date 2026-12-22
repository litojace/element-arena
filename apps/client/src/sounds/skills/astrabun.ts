// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./astrabun.m4a";

export const ASTRABUN_SHEET = {
  url,
  clips: {
    "bonk-1": { at: 0.09, length: 0.2304, db: -9.9 },
    "bonk-2": { at: 0.4104, length: 0.2056, db: -10.7 },
    "bonk-3": { at: 0.706, length: 0.2561, db: -9.1 },
    hop: { at: 1.0521, length: 0.4127, db: -3.3 },
    "pound-1": { at: 1.5548, length: 0.2681, db: -9.3 },
    "pound-2": { at: 1.9129, length: 0.2903, db: -10.8 },
    "pound-3": { at: 2.2931, length: 0.6721, db: -4.4 },
    "mochi-throw": { at: 3.0553, length: 0.1764, db: -5.6 },
    "mochi-splat-1": { at: 3.3216, length: 0.3405, db: -10.5 },
    "mochi-splat-2": { at: 3.7521, length: 0.3376, db: -7.5 },
    "moon-wind": { at: 4.1798, length: 0.3696, db: -4.2 },
    "moon-crash": { at: 4.6394, length: 1.2476, db: -5.8 },
    "bonk-body": { at: 5.977, length: 0.0593, db: -12.5 },
  },
} satisfies SoundSheet;
