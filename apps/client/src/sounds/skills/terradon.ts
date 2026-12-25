// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./terradon.m4a";

export const TERRADON_SHEET = {
  url,
  clips: {
    "swipe-1": { at: 0.09, length: 0.3129, db: -9.3 },
    "swipe-2": { at: 0.4929, length: 0.267, db: -8.7 },
    "swipe-3": { at: 0.85, length: 0.2796, db: -9.8 },
    "shell-shoot": { at: 1.2196, length: 0.2052, db: -9.7 },
    "shell-spin": { at: 1.5848, length: 1.2, db: -7.3, loop: true },
    "shell-bounce-1": { at: 2.9448, length: 0.0737, db: -12.8 },
    "shell-bounce-2": { at: 3.1085, length: 0.0728, db: -14.0 },
    "shell-knock": { at: 3.2713, length: 0.4677, db: -7.7 },
    "tuck-clunk": { at: 3.829, length: 0.279, db: -11.3 },
    "tuck-snore": { at: 4.268, length: 1.3, db: -8.3, loop: true },
    "tuck-burst": { at: 5.728, length: 0.4446, db: -9.2 },
    "quake-crack": { at: 6.2627, length: 0.8028, db: -9.5 },
    "quake-grumble": { at: 7.2255, length: 2.4, db: -10.4, loop: true },
    "quake-shock-1": { at: 9.7855, length: 0.2654, db: -8.0 },
    "quake-shock-2": { at: 10.1409, length: 0.3168, db: -7.4 },
    "quake-shock-3": { at: 10.5477, length: 0.2728, db: -8.5 },
    "quake-settle": { at: 10.9105, length: 0.5089, db: -18.4 },
    "wake-rise": { at: 11.5094, length: 1.302, db: -7.6 },
    "wake-breath": { at: 12.9713, length: 2.6, db: -10.4, loop: true },
    "wake-trample-1": { at: 15.7313, length: 0.7647, db: -6.9 },
    "wake-trample-2": { at: 16.586, length: 0.7137, db: -6.8 },
    "wake-sit": { at: 17.3897, length: 0.6058, db: -9.2 },
  },
} satisfies SoundSheet;
