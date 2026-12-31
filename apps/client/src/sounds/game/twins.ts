// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./twins.m4a";

export const TWINS_SHEET = {
  url,
  clips: {
    "beam-warn": { at: 0.09, length: 1.1489, db: -12.2 },
    "rush-warn": { at: 1.3289, length: 1.323, db: -3.6 },
    "chain-warn": { at: 2.7419, length: 1.2997, db: -10.2 },
    "field-warn": { at: 4.1317, length: 1.1994, db: -8.4 },
    "clap-warn": { at: 5.4211, length: 1.1994, db: -6.0 },
    beam: { at: 6.7105, length: 2.3161, db: -10.8 },
    "rush-hit": { at: 9.1166, length: 0.4103, db: -7.9 },
    "chain-hit-1": { at: 9.6169, length: 0.5, db: -11.0 },
    "chain-hit-2": { at: 10.2069, length: 0.4464, db: -10.9 },
    "field-hit": { at: 10.7433, length: 0.2274, db: -8.9 },
    "clap-hit": { at: 11.0607, length: 0.7734, db: -7.0 },
    plus: { at: 11.9241, length: 0.6825, db: -6.3 },
    minus: { at: 12.6966, length: 0.7021, db: -4.3 },
    settled: { at: 13.4887, length: 0.5433, db: -7.8 },
    "fizz-falls": { at: 14.122, length: 0.7034, db: -6.8 },
    "fizz-up": { at: 14.9154, length: 0.6705, db: -7.3 },
    "crackle-falls": { at: 15.6759, length: 1.0456, db: -5.7 },
    "crackle-up": { at: 16.8115, length: 1.0119, db: -5.8 },
    "clock-1": { at: 17.9134, length: 0.2176, db: -8.0 },
    "clock-2": { at: 18.2211, length: 0.2173, db: -8.6 },
    "clock-3": { at: 18.5284, length: 0.2177, db: -9.0 },
    chapter: { at: 18.8361, length: 1.0598, db: -9.6 },
    beaten: { at: 19.9859, length: 1.8733, db: -7.3 },
    "mirror-warn": { at: 21.9492, length: 1.9676, db: -8.3 },
    "overload-warn": { at: 24.0068, length: 1.4688, db: -8.6 },
    "short-warn": { at: 25.5656, length: 2.8998, db: -5.4 },
    "short-hit": { at: 28.5553, length: 0.7568, db: -6.7 },
  },
} satisfies SoundSheet;
