// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./prismell.m4a";

export const PRISMELL_SHEET = {
  url,
  clips: {
    "lance-warn": { at: 0.0900, length: 1.4500, db: -9.0 },
    "lance-hit": { at: 1.6300, length: 0.4152, db: -10.5 },
    "lance-short-warn": { at: 2.1351, length: 1.1000, db: -8.8 },
    "fan-warn": { at: 3.3251, length: 1.4500, db: -6.0 },
    "glare-warn": { at: 4.8651, length: 1.5786, db: -6.3 },
    "halo-warn": { at: 6.5337, length: 1.5396, db: -10.7 },
    "beam-1": { at: 8.1632, length: 0.3753, db: -9.3 },
    "beam-2": { at: 8.6285, length: 0.3687, db: -10.1 },
    "fan-hit": { at: 9.0872, length: 0.5400, db: -8.2 },
    "glare-hit": { at: 9.7173, length: 0.5701, db: -10.1 },
    "halo-hit": { at: 10.3774, length: 0.4832, db: -8.3 },
    "link-1": { at: 10.9506, length: 0.4441, db: -4.5 },
    "link-2": { at: 11.4846, length: 0.4441, db: -4.7 },
    "link-3": { at: 12.0187, length: 0.4443, db: -5.0 },
    "link-4": { at: 12.5530, length: 0.4446, db: -5.5 },
    "link-5": { at: 13.0876, length: 0.4442, db: -5.8 },
    "link-6": { at: 13.6217, length: 0.4442, db: -6.1 },
    "shield": { at: 14.1559, length: 0.6611, db: -7.0 },
    "turn-1": { at: 14.9071, length: 0.1644, db: -8.1 },
    "turn-2": { at: 15.1614, length: 0.1645, db: -8.3 },
    "scramble": { at: 15.4160, length: 0.4303, db: -12.4 },
    "chapter": { at: 15.9363, length: 0.8423, db: -9.0 },
    "beaten": { at: 16.8685, length: 1.8185, db: -6.0 },
  },
} satisfies SoundSheet;
