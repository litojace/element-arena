// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./match.m4a";

export const MATCH_SHEET = {
  url,
  clips: {
    "round-won": { at: 0.09, length: 0.9991, db: -9.2 },
    "round-lost": { at: 1.1791, length: 0.8336, db: -4.6 },
    "round-drawn": { at: 2.1027, length: 0.8307, db: -8.1 },
    orb: { at: 3.0235, length: 0.2935, db: -8.9 },
    "orb-energy": { at: 3.407, length: 0.3646, db: -7.9 },
    gem: { at: 3.8616, length: 0.3444, db: -7.3 },
    "heal-1": { at: 4.2961, length: 0.3719, db: -6.9 },
    "heal-2": { at: 4.758, length: 0.3728, db: -6.1 },
    "heal-3": { at: 5.2207, length: 0.3721, db: -5.5 },
    energy: { at: 5.6828, length: 0.3639, db: -9.4 },
    "gem-pickup": { at: 6.1367, length: 0.2222, db: -9.1 },
    "gem-bank": { at: 6.4489, length: 0.4652, db: -14.1 },
    step: { at: 7.0041, length: 0.3475, db: -10.2 },
    chosen: { at: 7.4416, length: 0.3908, db: -12.2 },
    ping: { at: 7.9223, length: 0.36, db: -9.3 },
    enrage: { at: 8.3723, length: 1.0366, db: -7.7 },
    "echo-soon": { at: 9.4989, length: 0.78, db: -6.0 },
    "echo-beaten-1": { at: 10.3689, length: 0.3136, db: -10.8 },
    "echo-beaten-2": { at: 10.7725, length: 0.3115, db: -9.9 },
    "echo-beaten-3": { at: 11.174, length: 0.3128, db: -10.0 },
    "wave-cleared": { at: 11.5768, length: 0.5005, db: -8.6 },
    "floor-cleared": { at: 12.1672, length: 1.155, db: -8.7 },
    escorts: { at: 13.4122, length: 0.7287, db: -5.0 },
  },
} satisfies SoundSheet;
