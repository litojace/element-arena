// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./pangrove.m4a";

export const PANGROVE_SHEET = {
  url,
  clips: {
    "scale-1": { at: 0.09, length: 0.1914, db: -10.2 },
    "scale-2": { at: 0.3714, length: 0.197, db: -11.4 },
    "scale-3": { at: 0.6584, length: 0.1939, db: -10.1 },
    "tongue-thwip": { at: 0.9423, length: 0.2578, db: -5.0 },
    shrapnel: { at: 1.2901, length: 0.3788, db: -12.6 },
    "plate-stick-1": { at: 1.7588, length: 0.2677, db: -15.4 },
    "plate-stick-2": { at: 2.1165, length: 0.2468, db: -14.7 },
    "plate-stick-3": { at: 2.4533, length: 0.2712, db: -15.5 },
    "tunnel-dive": { at: 2.8145, length: 0.4501, db: -10.1 },
    "tunnel-shuffle": { at: 3.4246, length: 0.8571, db: -8.5, loop: true },
    "tunnel-burst": { at: 4.4417, length: 0.3841, db: -11.4 },
    "storm-go": { at: 4.9158, length: 0.7563, db: -11.8 },
    "storm-whirl": { at: 5.8321, length: 2.0138, db: -7.3, loop: true },
    "storm-slice-1": { at: 8.0059, length: 0.1395, db: -10.3 },
    "storm-slice-2": { at: 8.2354, length: 0.1395, db: -10.5 },
    "storm-slice-3": { at: 8.4649, length: 0.1395, db: -10.6 },
    "storm-gust": { at: 8.6944, length: 0.6336, db: -9.9 },
  },
} satisfies SoundSheet;
