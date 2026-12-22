// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./inkpurr.m4a";

export const INKPURR_SHEET = {
  url,
  clips: {
    "hands-warn": { at: 0.0900, length: 1.3939, db: -6.3 },
    "hands-hit": { at: 1.5739, length: 0.9076, db: -5.1 },
  },
} satisfies SoundSheet;
