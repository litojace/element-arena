// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./pangrove.m4a";

export const PANGROVE_SHEET = {
  url,
  clips: {
    "scale-1": { at: 0.0900, length: 0.1914, db: -10.2 },
    "scale-2": { at: 0.3714, length: 0.1970, db: -11.4 },
    "scale-3": { at: 0.6584, length: 0.1939, db: -10.1 },
    "tongue-thwip": { at: 0.9423, length: 0.2578, db: -5.0 },
    "shrapnel": { at: 1.2901, length: 0.3788, db: -12.6 },
    "tunnel-dive": { at: 1.7588, length: 0.4501, db: -10.1 },
    "tunnel-shuffle": { at: 2.3689, length: 0.8571, db: -8.5, loop: true },
    "tunnel-burst": { at: 3.3861, length: 0.3841, db: -11.4 },
    "storm-go": { at: 3.8602, length: 0.7563, db: -11.8 },
    "storm-whirl": { at: 4.7765, length: 2.0138, db: -7.3, loop: true },
    "storm-slice-1": { at: 6.9503, length: 0.1395, db: -10.3 },
    "storm-slice-2": { at: 7.1798, length: 0.1395, db: -10.5 },
    "storm-slice-3": { at: 7.4093, length: 0.1395, db: -10.6 },
    "storm-gust": { at: 7.6388, length: 0.6336, db: -9.9 },
  },
} satisfies SoundSheet;
