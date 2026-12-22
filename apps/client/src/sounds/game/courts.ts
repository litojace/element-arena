// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./courts.m4a";

export const COURTS_SHEET = {
  url,
  clips: {
    "burner-warn": { at: 0.09, length: 1.0985, db: -17.7 },
    "burner-1": { at: 1.2785, length: 0.4859, db: -9.9 },
    "burner-2": { at: 1.8544, length: 0.4807, db: -10.2 },
    "burner-3": { at: 2.4252, length: 0.4866, db: -9.0 },
    "pond-warn": { at: 3.0017, length: 1.1974, db: -9.1 },
    "pond-1": { at: 4.2891, length: 0.5729, db: -9.3 },
    "pond-2": { at: 4.952, length: 0.5771, db: -6.9 },
    "pond-3": { at: 5.6191, length: 0.5477, db: -7.8 },
    "rails-warn": { at: 6.2568, length: 1.1998, db: -3.2 },
    "rails-1": { at: 7.5467, length: 0.4261, db: -10.2 },
    "rails-2": { at: 8.0628, length: 0.3641, db: -9.9 },
    "rails-3": { at: 8.5169, length: 0.4767, db: -10.1 },
    "gust-warn": { at: 9.0836, length: 1.1981, db: -5.7 },
    "gust-1": { at: 10.3717, length: 0.9587, db: -11.0 },
    "gust-2": { at: 11.4204, length: 0.9546, db: -11.6 },
    "block-warn": { at: 12.465, length: 0.9345, db: -12.1 },
    "block-up": { at: 13.4895, length: 0.299, db: -13.1 },
    "block-down": { at: 13.8785, length: 0.4399, db: -9.7 },
  },
} satisfies SoundSheet;
