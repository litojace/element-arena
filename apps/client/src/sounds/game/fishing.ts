// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./fishing.m4a";

export const FISHING_SHEET = {
  url,
  clips: {
    "cast-1": { at: 0.09, length: 0.4819, db: -12.3 },
    "cast-2": { at: 0.6619, length: 0.5049, db: -14.8 },
    "plop-1": { at: 1.2568, length: 0.1902, db: -6.0 },
    "plop-2": { at: 1.5371, length: 0.1849, db: -5.7 },
    "nibble-1": { at: 1.812, length: 0.0529, db: -9.8 },
    "nibble-2": { at: 1.9549, length: 0.0532, db: -10.3 },
    "nibble-3": { at: 2.0981, length: 0.0528, db: -9.2 },
    bite: { at: 2.2409, length: 0.4219, db: -8.8 },
    "reel-turn": { at: 2.8227, length: 1.484, db: -18.5, loop: true },
    "thrash-1": { at: 4.4667, length: 0.6359, db: -13.6 },
    "thrash-2": { at: 5.1927, length: 0.7473, db: -14.0 },
    "thrash-3": { at: 6.03, length: 0.657, db: -13.4 },
    "leap-1": { at: 6.777, length: 1.0768, db: -10.4 },
    "leap-2": { at: 7.9438, length: 1.1705, db: -11.4 },
    "landed-1": { at: 9.2043, length: 0.2197, db: -13.4 },
    "landed-2": { at: 9.514, length: 0.2255, db: -13.4 },
    "catch-common": { at: 9.8295, length: 0.4307, db: -9.4 },
    "catch-uncommon": { at: 10.3502, length: 0.6158, db: -10.0 },
    "catch-rare": { at: 11.0559, length: 0.8737, db: -9.2 },
    "catch-legendary": { at: 12.0196, length: 1.5888, db: -7.8 },
    lost: { at: 13.6984, length: 0.4106, db: -5.5 },
  },
} satisfies SoundSheet;
