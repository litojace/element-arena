// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./tidelotl.m4a";

export const TIDELOTL_SHEET = {
  url,
  clips: {
    "bubbles-warn": { at: 0.0900, length: 0.8810, db: -6.2 },
    "pop-1": { at: 1.0610, length: 0.1168, db: -7.9 },
    "pop-2": { at: 1.2679, length: 0.1099, db: -9.7 },
    "pop-3": { at: 1.4678, length: 0.1099, db: -9.7 },
  },
} satisfies SoundSheet;
