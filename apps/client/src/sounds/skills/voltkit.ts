// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./voltkit.m4a";

export const VOLTKIT_SHEET = {
  url,
  clips: {
    "dart-1": { at: 0.09, length: 0.1281, db: -12.3 },
    "dart-2": { at: 0.3081, length: 0.1146, db: -12.3 },
    "dart-3": { at: 0.5127, length: 0.1391, db: -12.7 },
    lance: { at: 0.7418, length: 0.34, db: -9.7 },
    "lance-hit-1": { at: 1.1718, length: 0.3789, db: -9.4 },
    "lance-hit-2": { at: 1.6407, length: 0.3783, db: -10.0 },
    "rod-plant": { at: 2.109, length: 0.376, db: -12.0 },
    "rod-hum": { at: 2.645, length: 1.6, db: -6.5, loop: true },
    "rod-zap-1": { at: 4.405, length: 0.1844, db: -14.0 },
    "rod-zap-2": { at: 4.6794, length: 0.1606, db: -13.8 },
    "rod-zap-3": { at: 4.93, length: 0.2117, db: -12.5 },
    "rod-out": { at: 5.2317, length: 0.475, db: -7.5 },
    "glide-pop": { at: 5.7966, length: 0.5193, db: -7.2 },
    "glide-air": { at: 6.4759, length: 1.2, db: -9.8, loop: true },
    "glide-fold": { at: 7.8359, length: 0.2192, db: -9.2 },
    "storm-call": { at: 8.1451, length: 0.4895, db: -6.9 },
    "storm-open": { at: 8.7247, length: 1.1099, db: -8.8 },
    "storm-roll": { at: 9.9946, length: 2.6, db: -10.8, loop: true },
    "bolt-1": { at: 12.7546, length: 0.798, db: -10.3 },
    "bolt-2": { at: 13.6425, length: 0.8213, db: -12.7 },
    "bolt-3": { at: 14.5539, length: 1.0175, db: -9.4 },
    "bolt-4": { at: 15.6613, length: 1.0356, db: -11.0 },
    "storm-away": { at: 16.7869, length: 1.2285, db: -9.0 },
    "lance-stand-1": { at: 18.1055, length: 0.4622, db: -18.4 },
    "lance-stand-2": { at: 18.6577, length: 0.453, db: -18.6 },
  },
} satisfies SoundSheet;
