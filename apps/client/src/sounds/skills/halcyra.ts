// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./halcyra.m4a";

export const HALCYRA_SHEET = {
  url,
  clips: {
    "quill-1": { at: 0.09, length: 0.0868, db: -7.5 },
    "quill-2": { at: 0.2668, length: 0.0851, db: -10.1 },
    "quill-3": { at: 0.4419, length: 0.0846, db: -10.4 },
    "pin-thwip": { at: 0.6164, length: 0.1593, db: -10.2 },
    "pin-thwack": { at: 0.8657, length: 0.3287, db: -8.2 },
    "pin-chip-1": { at: 1.2844, length: 0.2683, db: -15.4 },
    "pin-chip-2": { at: 1.6427, length: 0.2371, db: -15.8 },
    "focus-aim": { at: 1.9698, length: 0.3873, db: -6.0 },
    "focus-crack": { at: 2.4471, length: 0.5982, db: -9.2 },
    rewind: { at: 3.1353, length: 0.5134, db: -6.9 },
    "lance-draw": { at: 3.7387, length: 0.5499, db: -6.2 },
    "lance-pierce": { at: 4.3786, length: 0.7486, db: -8.9 },
  },
} satisfies SoundSheet;
