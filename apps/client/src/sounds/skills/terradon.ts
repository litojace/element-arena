// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./terradon.m4a";

export const TERRADON_SHEET = {
  url,
  clips: {
    "swipe-1": { at: 0.0900, length: 0.1929, db: -9.3 },
    "swipe-2": { at: 0.3729, length: 0.1754, db: -8.7 },
    "swipe-3": { at: 0.6383, length: 0.2097, db: -9.8 },
    "shell-shoot": { at: 0.9380, length: 0.2052, db: -9.7 },
    "shell-spin": { at: 1.3032, length: 1.2000, db: -7.3, loop: true },
    "shell-bounce-1": { at: 2.6632, length: 0.0737, db: -12.8 },
    "shell-bounce-2": { at: 2.8269, length: 0.0728, db: -14.0 },
    "shell-knock": { at: 2.9897, length: 0.4677, db: -7.7 },
    "tuck-clunk": { at: 3.5474, length: 0.2790, db: -11.3 },
    "tuck-snore": { at: 3.9864, length: 1.3000, db: -8.3, loop: true },
    "tuck-burst": { at: 5.4464, length: 0.2530, db: -9.2 },
    "quake-crack": { at: 5.7894, length: 0.8028, db: -9.5 },
    "quake-grumble": { at: 6.7522, length: 2.4000, db: -11.4, loop: true },
    "quake-shock-1": { at: 9.3122, length: 0.2654, db: -8.0 },
    "quake-shock-2": { at: 9.6677, length: 0.3168, db: -7.4 },
    "quake-shock-3": { at: 10.0745, length: 0.2728, db: -8.5 },
    "quake-settle": { at: 10.4373, length: 0.5093, db: -18.4 },
    "wake-rise": { at: 11.0366, length: 1.3020, db: -7.6 },
    "wake-breath": { at: 12.4985, length: 2.6000, db: -10.4, loop: true },
    "wake-trample-1": { at: 15.2585, length: 0.7647, db: -6.9 },
    "wake-trample-2": { at: 16.1132, length: 0.7137, db: -6.8 },
    "wake-sit": { at: 16.9169, length: 0.6058, db: -9.2 },
  },
} satisfies SoundSheet;
