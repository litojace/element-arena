// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./glacelle.m4a";

export const GLACELLE_SHEET = {
  url,
  clips: {
    "shard-1": { at: 0.09, length: 0.2827, db: -8.1 },
    "shard-2": { at: 0.4627, length: 0.2194, db: -8.9 },
    "shard-3": { at: 0.7721, length: 0.3139, db: -8.0 },
    "ice-creak": { at: 1.1761, length: 0.1673, db: -4.8 },
    "ice-spread": { at: 1.4333, length: 0.7636, db: -12.3 },
    "ice-groan": { at: 2.3569, length: 2.0, db: -8.7, loop: true },
    "ice-nip-1": { at: 4.5169, length: 0.2054, db: -12.6 },
    "ice-nip-2": { at: 4.8123, length: 0.1953, db: -12.3 },
    "ice-nip-3": { at: 5.0976, length: 0.1972, db: -12.8 },
    "ice-break": { at: 5.3847, length: 0.3792, db: -12.6 },
    "bloom-seed": { at: 5.8539, length: 0.1971, db: -7.1 },
    "bloom-open": { at: 6.141, length: 0.4835, db: -10.1 },
    "bloom-freeze-1": { at: 6.7145, length: 0.7483, db: -9.8 },
    "bloom-freeze-2": { at: 7.5528, length: 0.7447, db: -10.2 },
    "breath-out": { at: 8.3875, length: 0.3515, db: -9.6 },
    "breath-blow": { at: 8.899, length: 1.3, db: -12.5, loop: true },
    "breath-chill-1": { at: 10.359, length: 0.1161, db: -10.3 },
    "breath-chill-2": { at: 10.5651, length: 0.1158, db: -10.1 },
    "breath-chill-3": { at: 10.7709, length: 0.116, db: -10.2 },
    "breath-end": { at: 10.9769, length: 0.2812, db: -11.5 },
    "white-inhale": { at: 11.3481, length: 0.3757, db: -8.5 },
    "white-gust": { at: 11.8138, length: 1.0256, db: -11.5 },
    "white-howl": { at: 12.9994, length: 2.6, db: -7.5, loop: true },
    "white-sting-1": { at: 15.7594, length: 0.2772, db: -12.0 },
    "white-sting-2": { at: 16.1266, length: 0.2722, db: -13.6 },
    "white-sting-3": { at: 16.4888, length: 0.2859, db: -13.8 },
    "white-settle": { at: 16.8647, length: 0.8986, db: -6.7 },
    "white-freeze": { at: 17.8533, length: 0.4107, db: -12.0 },
  },
} satisfies SoundSheet;
