import { SHADOPUS_SHEET } from "../../sounds/skills/shadopus";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Shadopus: wet tentacles, squirting ink; a sneaky slide down. */
export const SHADOPUS_SOUNDS: ChampionSounds = {
  champion: "shadopus",
  sheet: SHADOPUS_SHEET,
  skills: {
    // "Thwap."
    "tentacle-lash": {
      cast: { clips: ["lash-1", "lash-2", "lash-3"], db: LEVEL.basic },
    },
    // A squirt and a gloop; "splat" where it lands.
    "ink-jet": {
      cast: { clips: ["ink-squirt"], db: LEVEL.skill },
      shots: {
        land: { clips: ["ink-splat-1", "ink-splat-2"], db: LEVEL.landing - 3 },
      },
    },
    // A swish and a stab, suckers popping off.
    "ink-strike": { cast: { clips: ["strike"], db: LEVEL.skill } },
    // "Poof". Hidden, it is silent to everybody else: only its own player
    // hears the water close over them, and the drip as they show again.
    "ink-cloud": {
      cast: { clips: ["cloud-poof"], db: LEVEL.skill },
      bed: {
        clip: "cloud-hush",
        db: LEVEL.bed,
        while: "stealth",
        rise: 0.3,
        fall: 0.15,
        yoursOnly: true,
      },
      end: { clips: ["cloud-drip"], db: LEVEL.end, yoursOnly: true },
    },
    // Tentacles gather and shoot out; rubber stretches while they hold;
    // hurled, slammed.
    "kraken-grasp": {
      windUp: { clips: ["kraken-coil"], db: LEVEL.windUp },
      cast: { clips: ["kraken-reach"], db: LEVEL.ultimate },
      bed: {
        clip: "kraken-stretch",
        db: LEVEL.ultimateBed + 2,
        while: "grab",
        rise: 0.08,
        fall: 0.05,
      },
      shots: { burst: { clips: ["kraken-slam"], db: LEVEL.ultimate - 1 } },
    },
  },
};
