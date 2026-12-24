// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./shadopus.m4a";

export const SHADOPUS_SHEET = {
  url,
  clips: {
    "lash-1": { at: 0.09, length: 0.2023, db: -9.7 },
    "lash-2": { at: 0.3823, length: 0.1831, db: -11.9 },
    "lash-3": { at: 0.6553, length: 0.2535, db: -11.8 },
    "ink-squirt": { at: 0.9988, length: 0.3129, db: -8.4 },
    "ink-splat-1": { at: 1.4017, length: 0.2802, db: -9.5 },
    "ink-splat-2": { at: 1.7719, length: 0.2502, db: -10.5 },
    strike: { at: 2.1121, length: 0.3403, db: -9.1 },
    "cloud-poof": { at: 2.5424, length: 0.4499, db: -9.4 },
    "cloud-hush": { at: 3.1524, length: 3.0, db: -6.0, loop: true },
    "cloud-drip": { at: 6.3124, length: 0.1217, db: -10.4 },
    "kraken-coil": { at: 6.5241, length: 0.2928, db: -5.1 },
    "kraken-reach": { at: 6.9069, length: 0.4355, db: -8.4 },
    "kraken-stretch": { at: 7.5024, length: 1.1, db: -6.2, loop: true },
    "kraken-slam": { at: 8.7624, length: 0.8227, db: -6.8 },
  },
} satisfies SoundSheet;
