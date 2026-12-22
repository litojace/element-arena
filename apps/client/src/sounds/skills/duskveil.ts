// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./duskveil.m4a";

export const DUSKVEIL_SHEET = {
  url,
  clips: {
    "wisp-1": { at: 0.0900, length: 0.2059, db: -8.1 },
    "wisp-2": { at: 0.3859, length: 0.1871, db: -8.5 },
    "wisp-3": { at: 0.6630, length: 0.2248, db: -8.0 },
    "crawl-whisper": { at: 0.9778, length: 0.3430, db: -5.7 },
    "ghostfire": { at: 1.4108, length: 0.3371, db: -7.2 },
    "lantern-hang": { at: 1.8379, length: 0.5308, db: -5.3 },
    "lantern-flame": { at: 2.5287, length: 2.4000, db: -3.0, loop: true },
    "lantern-wisp-1": { at: 5.0887, length: 0.2359, db: -5.6 },
    "lantern-wisp-2": { at: 5.4145, length: 0.2359, db: -6.3 },
    "lantern-wisp-3": { at: 5.7404, length: 0.2359, db: -5.8 },
    "lantern-out": { at: 6.0662, length: 0.3861, db: -6.4 },
    "wraith-cold": { at: 6.5424, length: 0.2880, db: -2.2 },
    "wraith-wail": { at: 6.9204, length: 0.9472, db: -5.7 },
    "wraith-moan": { at: 8.0276, length: 2.6000, db: -2.5, loop: true },
    "wraith-swipe-1": { at: 10.7876, length: 0.1231, db: -7.5 },
    "wraith-swipe-2": { at: 11.0006, length: 0.1228, db: -8.7 },
    "wraith-swipe-3": { at: 11.2134, length: 0.1324, db: -9.2 },
    "wraith-reap": { at: 11.4358, length: 0.8711, db: -7.6 },
    "wraith-sigh": { at: 12.3969, length: 0.6012, db: -5.5 },
  },
} satisfies SoundSheet;
