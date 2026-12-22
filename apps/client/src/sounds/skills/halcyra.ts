// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./halcyra.m4a";

export const HALCYRA_SHEET = {
  url,
  clips: {
    "quill-1": { at: 0.0900, length: 0.0868, db: -7.5 },
    "quill-2": { at: 0.2668, length: 0.0851, db: -10.1 },
    "quill-3": { at: 0.4419, length: 0.0846, db: -10.4 },
    "pin-thwip": { at: 0.6164, length: 0.1593, db: -10.2 },
    "pin-thwack": { at: 0.8657, length: 0.3287, db: -8.2 },
    "focus-aim": { at: 1.2844, length: 0.3873, db: -6.0 },
    "focus-crack": { at: 1.7617, length: 0.2941, db: -9.2 },
    "rewind": { at: 2.1458, length: 0.5134, db: -6.9 },
    "lance-draw": { at: 2.7492, length: 0.5499, db: -6.2 },
    "lance-pierce": { at: 3.3891, length: 0.7486, db: -8.9 },
  },
} satisfies SoundSheet;
