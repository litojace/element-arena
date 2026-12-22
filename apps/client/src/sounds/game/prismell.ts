// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./prismell.m4a";

export const PRISMELL_SHEET = {
  url,
  clips: {
    "lance-warn": { at: 0.0900, length: 1.4500, db: -10.4 },
    "lance-hit": { at: 1.6300, length: 0.4152, db: -10.5 },
  },
} satisfies SoundSheet;
