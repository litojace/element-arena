// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./auralynx.m4a";

export const AURALYNX_SHEET = {
  url,
  clips: {
    "jab-1": { at: 0.09, length: 0.2812, db: -10.4 },
    "jab-2": { at: 0.4612, length: 0.2505, db: -10.7 },
    "jab-3": { at: 0.8017, length: 0.3193, db: -10.3 },
    "shard-fling": { at: 1.211, length: 0.3143, db: -9.0 },
    "shard-break-1": { at: 1.6153, length: 0.4002, db: -8.4 },
    "shard-break-2": { at: 2.1055, length: 0.4228, db: -9.9 },
    "paw-smash": { at: 2.6183, length: 0.8483, db: -8.4 },
    "guard-shing": { at: 3.5566, length: 0.58, db: -7.5 },
    "guard-hum": { at: 4.2966, length: 1.6, db: -5.4, loop: true },
    "guard-ring-1": { at: 6.0566, length: 0.39, db: -7.5 },
    "guard-ring-2": { at: 6.5366, length: 0.3902, db: -7.7 },
    "guard-fold": { at: 7.0168, length: 0.351, db: -7.2 },
    "cage-rise": { at: 7.4578, length: 0.3777, db: -6.6 },
    "cage-gong": { at: 7.9254, length: 1.2465, db: -7.8 },
    "cage-ring": { at: 9.332, length: 2.0, db: -5.1, loop: true },
    "cage-break": { at: 11.492, length: 0.4155, db: -8.8 },
  },
} satisfies SoundSheet;
