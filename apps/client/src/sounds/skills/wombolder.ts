// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./wombolder.m4a";

export const WOMBOLDER_SHEET = {
  url,
  clips: {
    "rump-1": { at: 0.09, length: 0.3354, db: -9.4 },
    "rump-2": { at: 0.5154, length: 0.2802, db: -9.6 },
    "rump-3": { at: 0.8856, length: 0.3194, db: -10.6 },
    "rush-start": { at: 1.295, length: 0.2266, db: -11.2 },
    "rush-dig": { at: 1.6816, length: 1.28, db: -14.3, loop: true },
    "rush-bump-1": { at: 3.1216, length: 0.5389, db: -10.3 },
    "rush-bump-2": { at: 3.7505, length: 0.4792, db: -10.7 },
    "bush-throw": { at: 4.3197, length: 0.4105, db: -8.8 },
    "bush-whir": { at: 4.8902, length: 1.6, db: -10.4, loop: true },
    "bush-turn": { at: 6.6502, length: 0.2394, db: -10.4 },
    "bush-catch": { at: 6.9796, length: 0.3013, db: -11.3 },
    "grudge-stomp": { at: 7.3709, length: 0.5541, db: -11.1 },
    "grudge-grumble": { at: 8.085, length: 2.0, db: -10.5, loop: true },
    "grudge-snort": { at: 10.245, length: 0.2645, db: -13.2 },
    "slide-rumble": { at: 10.5996, length: 0.258, db: -12.4 },
    "slide-go": { at: 10.9476, length: 0.4357, db: -10.7 },
    "slide-roll": { at: 11.5433, length: 1.8, db: -13.9, loop: true },
    "slide-crash": { at: 13.5033, length: 1.1229, db: -6.6 },
    "slide-settle": { at: 14.7161, length: 0.7236, db: -17.5 },
  },
} satisfies SoundSheet;
