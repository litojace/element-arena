// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./pyranda.m4a";

export const PYRANDA_SHEET = {
  url,
  clips: {
    "lob-1": { at: 0.09, length: 0.2015, db: -10.4 },
    "lob-2": { at: 0.3815, length: 0.1832, db: -10.2 },
    "lob-3": { at: 0.6546, length: 0.2205, db: -11.0 },
    "mortar-launch": { at: 0.9652, length: 0.5791, db: -10.3 },
    "mortar-land-1": { at: 1.6343, length: 0.7878, db: -10.0 },
    "mortar-land-2": { at: 2.5121, length: 0.8206, db: -11.3 },
    "coals-scatter": { at: 3.4227, length: 0.7167, db: -8.3 },
    "coals-glow": { at: 4.2994, length: 2.7, db: -19.7, loop: true },
    "coals-pop-1": { at: 7.1594, length: 0.1711, db: -8.9 },
    "coals-pop-2": { at: 7.4205, length: 0.1893, db: -9.3 },
    "coals-pop-3": { at: 7.6998, length: 0.1895, db: -10.9 },
    "coals-pop-4": { at: 7.9793, length: 0.1901, db: -11.4 },
    "coals-out": { at: 8.2595, length: 0.5247, db: -9.8 },
    "curtain-rise": { at: 8.8741, length: 0.8473, db: -13.6 },
    "curtain-burn": { at: 9.8814, length: 2.2, db: -8.1, loop: true },
    "curtain-scorch-1": { at: 12.2414, length: 0.5022, db: -15.5 },
    "curtain-scorch-2": { at: 12.8336, length: 0.4363, db: -15.9 },
    "curtain-eat-1": { at: 13.36, length: 0.2379, db: -10.7 },
    "curtain-eat-2": { at: 13.6878, length: 0.2009, db: -10.3 },
    "curtain-out": { at: 13.9787, length: 0.3988, db: -9.8 },
    "storm-load": { at: 14.4675, length: 0.3118, db: -13.7 },
    "storm-volley": { at: 14.8693, length: 0.7973, db: -9.4 },
    "storm-blast-1": { at: 15.7566, length: 0.7034, db: -10.0 },
    "storm-blast-2": { at: 16.55, length: 0.7815, db: -11.4 },
    "storm-blast-3": { at: 17.4215, length: 1.0739, db: -9.3 },
    "storm-blast-4": { at: 18.5854, length: 0.8657, db: -10.7 },
    "storm-blast-5": { at: 19.5411, length: 0.9478, db: -12.8 },
    "storm-embers": { at: 20.5789, length: 1.016, db: -19.8 },
  },
} satisfies SoundSheet;
