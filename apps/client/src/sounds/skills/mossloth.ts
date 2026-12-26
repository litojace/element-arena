// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./mossloth.m4a";

export const MOSSLOTH_SHEET = {
  url,
  clips: {
    "spit-1": { at: 0.09, length: 0.1535, db: -7.8 },
    "spit-2": { at: 0.3335, length: 0.1678, db: -6.7 },
    "spit-3": { at: 0.5913, length: 0.1387, db: -8.1 },
    "seed-plant": { at: 0.82, length: 0.3751, db: -8.9 },
    "seed-grow-1": { at: 1.285, length: 0.4812, db: -4.5 },
    "seed-grow-2": { at: 1.8563, length: 0.4789, db: -3.7 },
    "seed-snap-1": { at: 2.4251, length: 0.7591, db: -12.2 },
    "seed-snap-2": { at: 3.2742, length: 0.4906, db: -11.7 },
    "seed-snap-3": { at: 3.8548, length: 0.4223, db: -11.8 },
    "time-slow": { at: 4.3671, length: 0.9624, db: -5.9 },
    "time-tick": { at: 5.4895, length: 2.0, db: -12.4, loop: true },
    "time-pop": { at: 7.6495, length: 0.314, db: -11.6 },
    "swap-reach": { at: 8.0535, length: 0.3951, db: -8.3 },
    "swap-bloop": { at: 8.5387, length: 0.8661, db: -4.2 },
    "garden-stir": { at: 9.4947, length: 0.3579, db: -7.1 },
    "garden-burst": { at: 9.9426, length: 1.1542, db: -12.9 },
    "garden-grow": { at: 11.2568, length: 2.1, db: -11.5, loop: true },
    "garden-shoot-1": { at: 13.5168, length: 0.4669, db: -8.3 },
    "garden-shoot-2": { at: 14.0737, length: 0.3977, db: -4.6 },
    "garden-shoot-3": { at: 14.5614, length: 0.5334, db: -5.3 },
    "garden-shoot-4": { at: 15.1848, length: 0.7573, db: -5.6 },
    "garden-shoot-5": { at: 16.0321, length: 0.467, db: -5.3 },
    "garden-roots": { at: 16.5891, length: 1.0828, db: -8.1 },
  },
} satisfies SoundSheet;
