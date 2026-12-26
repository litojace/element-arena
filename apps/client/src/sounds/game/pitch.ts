// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./pitch.m4a";

export const PITCH_SHEET = {
  url,
  clips: {
    "kick-light-1": { at: 0.0900, length: 0.0779, db: -12.4 },
    "kick-light-2": { at: 0.2579, length: 0.0694, db: -15.0 },
    "kick-light-3": { at: 0.4173, length: 0.0810, db: -12.8 },
    "kick-hard-1": { at: 0.5883, length: 0.1480, db: -14.2 },
    "kick-hard-2": { at: 0.8263, length: 0.1480, db: -14.9 },
    "kick-hard-3": { at: 1.0643, length: 0.1480, db: -14.6 },
    "save-1": { at: 1.3023, length: 0.0854, db: -13.0 },
    "save-2": { at: 1.4777, length: 0.1052, db: -14.2 },
    "post-1": { at: 1.6729, length: 0.2168, db: -10.4 },
    "post-2": { at: 1.9797, length: 0.2210, db: -10.2 },
    "goal": { at: 2.2907, length: 0.7318, db: -10.6 },
  },
} satisfies SoundSheet;
