// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./lumoth.m4a";

export const LUMOTH_SHEET = {
  url,
  clips: {
    "glint-1": { at: 0.09, length: 0.1552, db: -8.7 },
    "glint-2": { at: 0.3352, length: 0.1553, db: -8.7 },
    "glint-3": { at: 0.5805, length: 0.1553, db: -8.7 },
    "dust-flap": { at: 0.8258, length: 0.352, db: -9.8 },
    "eye-pwing": { at: 1.2678, length: 0.3047, db: -9.6 },
    "kindle-light": { at: 1.6625, length: 0.6407, db: -8.4 },
    "kindle-flutter": { at: 2.4633, length: 2.0, db: -10.6, loop: true },
    "kindle-dim": { at: 4.6233, length: 0.3844, db: -8.3 },
    "flare-flutter": { at: 5.0977, length: 0.343, db: -8.3 },
    "flare-open": { at: 5.5307, length: 0.742, db: -8.1 },
    "flare-lantern": { at: 6.4327, length: 1.88, db: -8.1, loop: true },
    "flare-tear": { at: 8.4727, length: 0.8, db: -9.3 },
    "dust-puff-1": { at: 9.3627, length: 0.1451, db: -10.8 },
    "dust-puff-2": { at: 9.5978, length: 0.143, db: -11.3 },
    "dust-puff-3": { at: 9.8308, length: 0.1438, db: -9.7 },
  },
} satisfies SoundSheet;
