// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./wombolder.m4a";

export const WOMBOLDER_SHEET = {
  url,
  clips: {
    "rump-1": { at: 0.09, length: 0.2547, db: -9.4 },
    "rump-2": { at: 0.4347, length: 0.2271, db: -9.6 },
    "rump-3": { at: 0.7519, length: 0.2831, db: -10.6 },
    "rush-start": { at: 1.1249, length: 0.2266, db: -11.2 },
    "rush-dig": { at: 1.5115, length: 1.28, db: -14.3, loop: true },
    "rush-bump-1": { at: 2.9515, length: 0.4254, db: -10.3 },
    "rush-bump-2": { at: 3.4669, length: 0.3867, db: -10.6 },
    "bush-throw": { at: 3.9436, length: 0.4105, db: -8.8 },
    "bush-whir": { at: 4.514, length: 1.6, db: -10.4, loop: true },
    "bush-turn": { at: 6.274, length: 0.2394, db: -10.4 },
    "bush-catch": { at: 6.6035, length: 0.3013, db: -11.3 },
    "grudge-stomp": { at: 6.9948, length: 0.5541, db: -11.1 },
    "grudge-grumble": { at: 7.7089, length: 2.0, db: -10.5, loop: true },
    "grudge-snort": { at: 9.8689, length: 0.2645, db: -13.2 },
    "slide-rumble": { at: 10.2234, length: 0.258, db: -12.4 },
    "slide-go": { at: 10.5715, length: 0.4357, db: -10.7 },
    "slide-roll": { at: 11.1672, length: 1.8, db: -13.9, loop: true },
    "slide-crash": { at: 13.1272, length: 1.1229, db: -6.6 },
    "slide-settle": { at: 14.34, length: 0.7236, db: -17.5 },
  },
} satisfies SoundSheet;
