// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./menus.m4a";

export const MENUS_SHEET = {
  url,
  clips: {
    "tap-1": { at: 0.0900, length: 0.0413, db: -8.2 },
    "tap-2": { at: 0.2213, length: 0.0437, db: -7.9 },
    "tap-3": { at: 0.3550, length: 0.0420, db: -8.9 },
    "buy": { at: 0.4869, length: 0.8607, db: -8.2 },
    "match-found": { at: 1.4376, length: 0.8576, db: -8.8 },
  },
} satisfies SoundSheet;
