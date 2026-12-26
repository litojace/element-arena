// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./mystowl.m4a";

export const MYSTOWL_SHEET = {
  url,
  clips: {
    "dart-1": { at: 0.09, length: 0.1419, db: -10.7 },
    "dart-2": { at: 0.3219, length: 0.1418, db: -10.8 },
    "dart-3": { at: 0.5537, length: 0.1417, db: -10.4 },
    "ray-stare": { at: 0.7854, length: 0.4932, db: -9.4 },
    "hush-shh": { at: 1.3686, length: 0.5002, db: -7.3 },
    "cloak-fold": { at: 1.9588, length: 0.5634, db: -10.2 },
    "cloak-hum": { at: 2.6822, length: 2.4, db: -3.8, loop: true },
    "cloak-tap-1": { at: 5.2422, length: 0.1898, db: -9.0 },
    "cloak-tap-2": { at: 5.522, length: 0.1881, db: -10.1 },
    "cloak-open": { at: 5.8, length: 0.1695, db: -9.0 },
    "maze-breath": { at: 6.0596, length: 0.1994, db: -1.2 },
    "maze-hoots": { at: 6.349, length: 0.3662, db: -5.7 },
    "maze-snap": { at: 6.8051, length: 0.5132, db: -6.9 },
    "maze-walls": { at: 7.4084, length: 0.4700, db: -9.0 },
  },
} satisfies SoundSheet;
