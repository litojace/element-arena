// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./sunbara.m4a";

export const SUNBARA_SHEET = {
  url,
  clips: {
    "seed-1": { at: 0.09, length: 0.1405, db: -9.9 },
    "seed-2": { at: 0.3205, length: 0.125, db: -10.6 },
    "seed-3": { at: 0.5356, length: 0.1662, db: -8.9 },
    "yuzu-throw": { at: 0.7918, length: 0.2147, db: -7.1 },
    "yuzu-splash-1": { at: 1.0965, length: 0.4523, db: -12.8 },
    "yuzu-splash-2": { at: 1.6387, length: 0.4038, db: -12.2 },
    "spring-open": { at: 2.1325, length: 0.758, db: -10.4 },
    "spring-simmer": { at: 3.0506, length: 2.6, db: -7.9, loop: true },
    "spring-bubble-1": { at: 5.8106, length: 0.2173, db: -5.8 },
    "spring-bubble-2": { at: 6.1179, length: 0.2178, db: -6.2 },
    "spring-bubble-3": { at: 6.4257, length: 0.2169, db: -5.4 },
    "spring-sigh": { at: 6.7326, length: 0.4756, db: -6.8 },
    "day-burst": { at: 7.2982, length: 0.9513, db: -7.8 },
    "link-catch": { at: 8.3395, length: 0.771, db: -7.8 },
    "link-light": { at: 9.2705, length: 2.0, db: -6.6, loop: true },
    "link-off": { at: 11.4305, length: 0.6644, db: -6.4 },
  },
} satisfies SoundSheet;
