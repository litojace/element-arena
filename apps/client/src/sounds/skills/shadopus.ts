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
    strike: { at: 1.4017, length: 0.3403, db: -9.1 },
    "cloud-poof": { at: 1.832, length: 0.4499, db: -9.4 },
    "cloud-hush": { at: 2.442, length: 3.0, db: -6.0, loop: true },
    "cloud-drip": { at: 5.602, length: 0.1217, db: -10.4 },
    "kraken-coil": { at: 5.8136, length: 0.2928, db: -5.1 },
    "kraken-reach": { at: 6.1965, length: 0.4355, db: -8.4 },
    "kraken-stretch": { at: 6.792, length: 1.1, db: -6.2, loop: true },
    "kraken-slam": { at: 8.052, length: 0.8227, db: -6.8 },
  },
} satisfies SoundSheet;
