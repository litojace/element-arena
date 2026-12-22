// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./lumiwick.m4a";

export const LUMIWICK_SHEET = {
  url,
  clips: {
    "dive-warn": { at: 0.0900, length: 1.5493, db: -8.9 },
    "dive-hit": { at: 1.7293, length: 0.9178, db: -6.6 },
  },
} satisfies SoundSheet;
