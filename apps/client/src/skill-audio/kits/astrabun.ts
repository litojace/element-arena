import { ASTRABUN_SHEET } from "../../sounds/skills/astrabun";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Astrabun: a hollow mallet and squishy mochi; an octave "boing". */
export const ASTRABUN_SOUNDS: ChampionSounds = {
  champion: "astrabun",
  sheet: ASTRABUN_SHEET,
  skills: {
    // "Bonk"; its weight as it lands on somebody.
    "mallet-bop": {
      cast: { clips: ["bonk-1", "bonk-2", "bonk-3"], db: LEVEL.basic },
      shots: { hit: { clips: ["bonk-body"], db: -15.5, yoursOnly: true } },
    },
    // "Boing", a sparkle, soft feet down.
    "moon-hop": { cast: { clips: ["hop"], db: LEVEL.skill } },
    // One, two, and the big one.
    "mochi-pound": {
      cast: {
        clips: ["pound-1", "pound-2", "pound-3"],
        db: LEVEL.skill,
        pick: "nth",
      },
    },
    // A gloopy lob; "splat", and it stretches.
    "sticky-mochi": {
      cast: { clips: ["mochi-throw"], db: LEVEL.skill - 2 },
      shots: {
        land: { clips: ["mochi-splat-1", "mochi-splat-2"], db: LEVEL.landing },
      },
    },
    // A spring winds up; it lands with a giant soft crash.
    "full-moon": {
      windUp: { clips: ["moon-wind"], db: LEVEL.windUp },
      cast: { clips: ["moon-crash"], db: LEVEL.ultimate },
    },
  },
};
