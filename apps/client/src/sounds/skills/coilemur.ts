// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./coilemur.m4a";

export const COILEMUR_SHEET = {
  url,
  clips: {
    "swipe-1": { at: 0.09, length: 0.1719, db: -6.4 },
    "swipe-2": { at: 0.3519, length: 0.154, db: -7.7 },
    "swipe-3": { at: 0.596, length: 0.1959, db: -5.1 },
    "lash-wind": { at: 0.8819, length: 0.2684, db: -0.7 },
    lash: { at: 1.2403, length: 0.2189, db: -5.6 },
    "lash-pull": { at: 1.5492, length: 0.3586, db: -8.1 },
    "clamp-on": { at: 1.9978, length: 0.3158, db: -11.3 },
    "clamp-fuse": { at: 2.4736, length: 1.0, db: -7.4, loop: true },
    "clamp-blow": { at: 3.6336, length: 0.3105, db: -9.7 },
    "wire-hook": { at: 4.0341, length: 0.2566, db: -4.8 },
    "wire-on": { at: 4.3807, length: 0.3652, db: -6.0 },
    "wire-taut": { at: 4.9059, length: 1.8, db: -8.4, loop: true },
    "wire-jolt-1": { at: 6.8659, length: 0.2321, db: -6.7 },
    "wire-jolt-2": { at: 7.188, length: 0.2049, db: -7.6 },
    "wire-jolt-3": { at: 7.4829, length: 0.2641, db: -6.0 },
    "wire-yank": { at: 7.8371, length: 0.2986, db: -7.6 },
    "wire-off": { at: 8.2257, length: 0.5203, db: -7.1 },
    "magnet-on": { at: 8.836, length: 1.1034, db: -8.0 },
    "magnet-hum": { at: 10.0994, length: 2.0, db: -7.0, loop: true },
    "magnet-pull-1": { at: 12.2594, length: 0.4496, db: -5.9 },
    "magnet-pull-2": { at: 12.799, length: 0.4105, db: -6.0 },
    "magnet-pull-3": { at: 13.2995, length: 0.4973, db: -5.8 },
    "magnet-off": { at: 13.8868, length: 0.7474, db: -5.8 },
    "swipe-body": { at: 14.7242, length: 0.0593, db: -12.5 },
  },
} satisfies SoundSheet;
