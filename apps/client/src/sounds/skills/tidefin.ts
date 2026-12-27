// Written by scripts/sounds/bake-skills.py: don't edit by hand.
import type { SoundSheet } from "../../skill-audio/kit";
import url from "./tidefin.m4a";

export const TIDEFIN_SHEET = {
  url,
  clips: {
    "needle-1": { at: 0.09, length: 0.1605, db: -8.8 },
    "needle-2": { at: 0.3405, length: 0.1396, db: -10.3 },
    "needle-3": { at: 0.5701, length: 0.1783, db: -8.5 },
    "siphon-slurp": { at: 0.8384, length: 0.4696, db: -9.6 },
    "siphon-gurgle": { at: 1.468, length: 1.8, db: -11.1, loop: true },
    "siphon-sip-1": { at: 3.428, length: 0.0969, db: -5.9 },
    "siphon-sip-2": { at: 3.6149, length: 0.0968, db: -6.6 },
    "siphon-sip-3": { at: 3.8018, length: 0.0973, db: -7.0 },
    "siphon-sip-4": { at: 3.989, length: 0.0977, db: -7.4 },
    "siphon-sip-5": { at: 4.1767, length: 0.0976, db: -7.9 },
    "siphon-sip-6": { at: 4.3644, length: 0.0977, db: -8.4 },
    "siphon-off": { at: 4.5521, length: 0.218, db: -8.8 },
    dash: { at: 4.8601, length: 0.4041, db: -9.3 },
    "dash-slap-1": { at: 5.3542, length: 0.3475, db: -9.7 },
    "dash-slap-2": { at: 5.7917, length: 0.3027, db: -9.0 },
    "double-out": { at: 6.1844, length: 0.3099, db: -5.2 },
    "double-bob": { at: 6.6543, length: 2.4, db: -12.1, loop: true },
    "double-pop": { at: 9.2143, length: 0.4894, db: -7.2 },
    "wave-swell": { at: 9.7937, length: 0.385, db: -3.2 },
    "wave-crash": { at: 10.2687, length: 1.1752, db: -5.8 },
    "wave-roll": { at: 11.6038, length: 3.2, db: -8.9, loop: true },
    "wave-slap-1": { at: 14.9638, length: 0.7368, db: -6.7 },
    "wave-slap-2": { at: 15.7907, length: 0.8568, db: -7.5 },
    "wave-drain": { at: 16.7375, length: 0.8288, db: -6.8 },
  },
} satisfies SoundSheet;
