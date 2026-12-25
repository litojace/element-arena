// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./duskveil.m4a";

export const DUSKVEIL_SHEET = {
  url,
  clips: {
    "wisp-1": { at: 0.09, length: 0.2059, db: -8.1 },
    "wisp-2": { at: 0.3859, length: 0.1871, db: -8.5 },
    "wisp-3": { at: 0.663, length: 0.2248, db: -8.0 },
    "crawl-whisper": { at: 0.9778, length: 0.343, db: -5.7 },
    ghostfire: { at: 1.4108, length: 0.3371, db: -7.2 },
    "ghost-poof-1": { at: 1.8379, length: 0.2017, db: -7.4 },
    "ghost-poof-2": { at: 2.1296, length: 0.1923, db: -7.4 },
    "lantern-hang": { at: 2.4119, length: 0.5308, db: -5.3 },
    "lantern-flame": { at: 3.1027, length: 2.4, db: -3.0, loop: true },
    "lantern-wisp-1": { at: 5.6627, length: 0.4117, db: -5.6 },
    "lantern-wisp-2": { at: 6.1643, length: 0.3996, db: -6.3 },
    "lantern-wisp-3": { at: 6.654, length: 0.4254, db: -5.8 },
    "lantern-out": { at: 7.1694, length: 0.3861, db: -6.4 },
    "wraith-cold": { at: 7.6455, length: 0.288, db: -2.2 },
    "wraith-wail": { at: 8.0235, length: 0.9472, db: -5.7 },
    "wraith-moan": { at: 9.1307, length: 2.6, db: -2.5, loop: true },
    "wraith-swipe-1": { at: 11.8907, length: 0.1231, db: -7.5 },
    "wraith-swipe-2": { at: 12.1038, length: 0.1228, db: -8.7 },
    "wraith-swipe-3": { at: 12.3166, length: 0.1324, db: -9.2 },
    "wraith-reap": { at: 12.539, length: 0.8711, db: -7.6 },
    "wraith-sigh": { at: 13.5001, length: 0.6012, db: -5.5 },
    "crawl-grab-1": { at: 14.1913, length: 0.2359, db: -7.7 },
    "crawl-grab-2": { at: 14.5172, length: 0.184, db: -8.6 },
  },
} satisfies SoundSheet;
