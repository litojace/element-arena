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
    "clamp-blow": { at: 3.6336, length: 0.4529, db: -9.7 },
    "wire-hook": { at: 4.1765, length: 0.2566, db: -4.8 },
    "wire-on": { at: 4.5232, length: 0.3652, db: -6.0 },
    "wire-taut": { at: 5.0484, length: 1.8, db: -8.4, loop: true },
    "wire-jolt-1": { at: 7.0084, length: 0.2321, db: -6.7 },
    "wire-jolt-2": { at: 7.3305, length: 0.2049, db: -7.6 },
    "wire-jolt-3": { at: 7.6254, length: 0.2641, db: -6.0 },
    "wire-yank": { at: 7.9795, length: 0.2986, db: -7.6 },
    "wire-off": { at: 8.3681, length: 0.5203, db: -7.1 },
    "magnet-on": { at: 8.9785, length: 1.1034, db: -8.0 },
    "magnet-hum": { at: 10.2419, length: 2.0, db: -7.0, loop: true },
    "magnet-pull-1": { at: 12.4019, length: 0.4496, db: -5.9 },
    "magnet-pull-2": { at: 12.9415, length: 0.4105, db: -6.0 },
    "magnet-pull-3": { at: 13.442, length: 0.4973, db: -5.8 },
    "magnet-off": { at: 14.0293, length: 0.9221, db: -5.8 },
  },
} satisfies SoundSheet;
