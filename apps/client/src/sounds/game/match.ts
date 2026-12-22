// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./match.m4a";

export const MATCH_SHEET = {
  url,
  clips: {
    "round-won": { at: 0.09, length: 0.9418, db: -7.8 },
    "round-lost": { at: 1.1218, length: 0.8365, db: -2.5 },
    "round-drawn": { at: 2.0483, length: 0.7721, db: -5.4 },
    orb: { at: 2.9103, length: 0.2935, db: -8.9 },
    "orb-energy": { at: 3.2938, length: 0.365, db: -7.4 },
    gem: { at: 3.7488, length: 0.3445, db: -7.3 },
    "heal-1": { at: 4.1833, length: 0.3719, db: -6.9 },
    "heal-2": { at: 4.6453, length: 0.3728, db: -6.1 },
    "heal-3": { at: 5.108, length: 0.3721, db: -5.5 },
    energy: { at: 5.5701, length: 0.3639, db: -9.4 },
    "gem-pickup": { at: 6.024, length: 0.2222, db: -9.1 },
    "gem-bank": { at: 6.3362, length: 0.4614, db: -9.6 },
    step: { at: 6.8876, length: 0.3455, db: -6.1 },
    chosen: { at: 7.3231, length: 0.3924, db: -11.7 },
    ping: { at: 7.8056, length: 0.3456, db: -7.4 },
    enrage: { at: 8.2412, length: 0.9481, db: -6.7 },
    "echo-soon": { at: 9.2793, length: 0.7777, db: -4.9 },
    "echo-beaten-1": { at: 10.147, length: 0.3136, db: -10.8 },
    "echo-beaten-2": { at: 10.5507, length: 0.3115, db: -9.9 },
    "echo-beaten-3": { at: 10.9521, length: 0.3128, db: -10.0 },
    "wave-cleared": { at: 11.3549, length: 0.4446, db: -7.1 },
    "floor-cleared": { at: 11.8895, length: 1.2401, db: -8.0 },
    escorts: { at: 13.2197, length: 0.7287, db: -5.0 },
  },
} satisfies SoundSheet;
