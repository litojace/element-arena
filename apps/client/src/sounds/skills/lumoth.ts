// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./lumoth.m4a";

export const LUMOTH_SHEET = {
  url,
  clips: {
    "glint-1": { at: 0.0900, length: 0.1552, db: -8.7 },
    "glint-2": { at: 0.3352, length: 0.1553, db: -8.7 },
    "glint-3": { at: 0.5805, length: 0.1553, db: -8.7 },
    "dust-flap": { at: 0.8258, length: 0.3520, db: -9.8 },
    "eye-pwing": { at: 1.2678, length: 0.3047, db: -9.6 },
    "kindle-light": { at: 1.6625, length: 0.6413, db: -7.8 },
    "kindle-flutter": { at: 2.4639, length: 2.0000, db: -10.6, loop: true },
    "kindle-dim": { at: 4.6239, length: 0.3844, db: -8.3 },
    "flare-flutter": { at: 5.0983, length: 0.3430, db: -8.3 },
    "flare-open": { at: 5.5313, length: 0.7420, db: -8.1 },
    "flare-hum": { at: 6.4333, length: 1.2000, db: -6.0, loop: true },
    "flare-bloom": { at: 7.7933, length: 0.7817, db: -9.5 },
  },
} satisfies SoundSheet;
