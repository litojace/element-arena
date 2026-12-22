// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./twins.m4a";

export const TWINS_SHEET = {
  url,
  clips: {
    "beam-warn": { at: 0.0900, length: 1.1491, db: -9.1 },
    "rush-warn": { at: 1.3291, length: 1.3231, db: -4.7 },
    "chain-warn": { at: 2.7422, length: 1.2997, db: -10.2 },
    "field-warn": { at: 4.1320, length: 1.1995, db: -8.4 },
    "clap-warn": { at: 5.4215, length: 1.1995, db: -2.8 },
    "beam": { at: 6.7110, length: 2.3161, db: -10.8 },
    "rush-hit": { at: 9.1171, length: 0.4103, db: -7.9 },
    "chain-hit-1": { at: 9.6174, length: 0.5000, db: -11.0 },
    "chain-hit-2": { at: 10.2074, length: 0.4464, db: -10.9 },
    "field-hit": { at: 10.7439, length: 0.2274, db: -8.9 },
    "clap-hit": { at: 11.0612, length: 0.7734, db: -7.0 },
    "plus": { at: 11.9247, length: 0.6825, db: -6.3 },
    "minus": { at: 12.6971, length: 0.7021, db: -4.3 },
    "settled": { at: 13.4893, length: 0.5433, db: -7.8 },
    "fizz-falls": { at: 14.1225, length: 0.7034, db: -6.8 },
    "fizz-up": { at: 14.9159, length: 0.6705, db: -7.3 },
    "crackle-falls": { at: 15.6764, length: 1.0456, db: -5.7 },
    "crackle-up": { at: 16.8121, length: 1.0119, db: -5.8 },
    "clock-1": { at: 17.9140, length: 0.2176, db: -8.0 },
    "clock-2": { at: 18.2216, length: 0.2173, db: -8.6 },
    "clock-3": { at: 18.5289, length: 0.2177, db: -9.0 },
    "chapter": { at: 18.8366, length: 1.0598, db: -9.6 },
    "beaten": { at: 19.9864, length: 1.8733, db: -7.3 },
  },
} satisfies SoundSheet;
