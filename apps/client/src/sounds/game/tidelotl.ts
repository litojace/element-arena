// Written by scripts/sounds/bake-game.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./tidelotl.m4a";

export const TIDELOTL_SHEET = {
  url,
  clips: {
    "bubbles-warn": { at: 0.09, length: 0.8796, db: -7.2 },
    "pop-1": { at: 1.0596, length: 0.1168, db: -7.9 },
    "pop-2": { at: 1.2664, length: 0.1099, db: -9.7 },
    "pop-3": { at: 1.4663, length: 0.1099, db: -9.7 },
    "dive-warn": { at: 1.6663, length: 1.9293, db: -7.2 },
    "tail-warn": { at: 3.6856, length: 0.9993, db: -5.8 },
    "wave-warn": { at: 4.7749, length: 1.3961, db: -5.5 },
    "tide-warn": { at: 6.261, length: 1.8353, db: -5.0 },
    "undertow-warn": { at: 8.1863, length: 1.199, db: -5.0 },
    "prison-warn": { at: 9.4753, length: 0.9997, db: -9.2 },
    "dive-hit": { at: 10.565, length: 1.099, db: -7.7 },
    "tail-hit": { at: 11.7541, length: 0.5923, db: -6.4 },
    "wave-hit": { at: 12.4363, length: 1.4181, db: -10.7 },
    "tide-hit": { at: 13.9445, length: 1.2706, db: -11.9 },
    ebb: { at: 15.3051, length: 0.9469, db: -4.1 },
    pull: { at: 16.342, length: 3.2612, db: -9.2 },
    "prison-hit": { at: 19.6932, length: 0.4002, db: -6.8 },
    sinks: { at: 20.1834, length: 1.1408, db: -5.2 },
    "hurry-1": { at: 21.4142, length: 0.3204, db: -8.3 },
    "hurry-2": { at: 21.8246, length: 0.3207, db: -8.0 },
    "hurry-3": { at: 22.2353, length: 0.3208, db: -8.5 },
    freed: { at: 22.646, length: 0.5361, db: -7.2 },
    chapter: { at: 23.2722, length: 1.8353, db: -3.8 },
    beaten: { at: 25.1975, length: 1.9112, db: -6.0 },
    "breaker-warn": { at: 27.1987, length: 1.5996, db: -6.1 },
    "geyser-warn": { at: 28.8883, length: 1.1996, db: -6.9 },
    "geyser-hit-1": { at: 30.1779, length: 1.3024, db: -8.8 },
    "geyser-hit-2": { at: 31.5703, length: 1.1071, db: -6.8 },
    "geyser-hit-3": { at: 32.7673, length: 0.9382, db: -5.9 },
  },
} satisfies SoundSheet;
