// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./cindrake.m4a";

export const CINDRAKE_SHEET = {
  url,
  clips: {
    "snap-1": { at: 0.0900, length: 0.2248, db: -13.7 },
    "snap-2": { at: 0.4048, length: 0.1972, db: -14.1 },
    "snap-3": { at: 0.6920, length: 0.2498, db: -13.4 },
    "flare": { at: 1.0319, length: 0.5469, db: -9.1 },
    "flare-roar": { at: 1.7387, length: 0.7000, db: -9.8, loop: true },
    "flare-puff-1": { at: 2.5987, length: 0.0839, db: -10.7 },
    "flare-puff-2": { at: 2.7726, length: 0.0829, db: -12.4 },
    "flare-puff-3": { at: 2.9455, length: 0.0822, db: -11.6 },
    "flare-shut": { at: 3.1176, length: 0.1342, db: -7.7 },
    "leap": { at: 3.3419, length: 0.2355, db: -6.6 },
    "leap-land": { at: 3.6674, length: 1.1108, db: -9.0 },
    "cracks-open": { at: 4.8682, length: 0.6276, db: -9.3 },
    "cracks-simmer": { at: 5.6558, length: 2.4000, db: -7.0, loop: true },
    "cracks-spit-1": { at: 8.2158, length: 0.2372, db: -6.0 },
    "cracks-spit-2": { at: 8.5430, length: 0.2118, db: -6.7 },
    "cracks-spit-3": { at: 8.8448, length: 0.2635, db: -5.6 },
    "cracks-cool": { at: 9.1983, length: 0.2712, db: -11.6 },
    "pillar-inhale": { at: 9.5595, length: 0.1780, db: -5.7 },
    "pillar-rise": { at: 9.8276, length: 1.2909, db: -9.3 },
    "pillar-roar": { at: 11.2784, length: 3.4000, db: -9.4, loop: true },
    "pillar-thump-1": { at: 14.8384, length: 0.3837, db: -7.4 },
    "pillar-thump-2": { at: 15.3122, length: 0.3426, db: -6.8 },
    "pillar-thump-3": { at: 15.7448, length: 0.4251, db: -8.2 },
    "pillar-out": { at: 16.2599, length: 0.6253, db: -7.1 },
  },
} satisfies SoundSheet;
