// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./auralynx.m4a";

export const AURALYNX_SHEET = {
  url,
  clips: {
    "jab-1": { at: 0.0900, length: 0.2812, db: -10.4 },
    "jab-2": { at: 0.4612, length: 0.2505, db: -10.7 },
    "jab-3": { at: 0.8017, length: 0.3193, db: -10.3 },
    "shard-fling": { at: 1.2110, length: 0.3143, db: -9.0 },
    "paw-smash": { at: 1.6153, length: 0.8483, db: -8.4 },
    "guard-shing": { at: 2.5536, length: 0.5800, db: -7.5 },
    "guard-hum": { at: 3.2937, length: 1.6000, db: -5.4, loop: true },
    "guard-ring-1": { at: 5.0537, length: 0.3900, db: -7.5 },
    "guard-ring-2": { at: 5.5337, length: 0.3902, db: -7.7 },
    "guard-fold": { at: 6.0139, length: 0.3510, db: -7.2 },
    "cage-rise": { at: 6.4548, length: 0.3777, db: -6.6 },
    "cage-gong": { at: 6.9225, length: 1.2465, db: -7.8 },
    "cage-ring": { at: 8.3290, length: 2.0000, db: -5.1, loop: true },
    "cage-break": { at: 10.4890, length: 0.4155, db: -8.8 },
  },
} satisfies SoundSheet;
