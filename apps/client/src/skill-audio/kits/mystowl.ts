import { MYSTOWL_SHEET } from "../../sounds/skills/mystowl";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Mystowl: hoots, eerie held tones, "shhh"; two hoots, the second lower. */
export const MYSTOWL_SOUNDS: ChampionSounds = {
  champion: "mystowl",
  sheet: MYSTOWL_SHEET,
  skills: {
    // A ripple in the air.
    "mind-dart": {
      cast: { clips: ["dart-1", "dart-2", "dart-3"], db: LEVEL.basic },
    },
    // The eye blinks open; an eerie fifth bends away.
    "third-eye-ray": {
      cast: { clips: ["ray-stare"], db: LEVEL.skill },
    },
    // A push of air, then "shhh".
    hush: {
      cast: { clips: ["hush-shh"], db: LEVEL.skill },
    },
    // Two flaps fold shut; a glassy hum behind them; a tap for each blow they
    // stop; one flap opens them.
    "wing-cloak": {
      cast: { clips: ["cloak-fold"], db: LEVEL.skill },
      bed: {
        clip: "cloak-hum",
        db: LEVEL.bed - 2,
        while: "shield",
        rise: 0.3,
        fall: 0.12,
      },
      shots: {
        guard: { clips: ["cloak-tap-1", "cloak-tap-2"], db: LEVEL.pulse },
      },
      end: { clips: ["cloak-open"], db: LEVEL.end },
    },
    // A breath in; two hoots, two chords swirling apart; they snap together as
    // the maze shuts. Its walls slide back into the floor.
    "mind-maze": {
      windUp: { clips: ["maze-breath"], db: LEVEL.windUp },
      cast: { clips: ["maze-hoots"], db: LEVEL.ultimate },
      shots: { tick: { clips: ["maze-snap"], db: LEVEL.ultimate - 1 } },
      end: { clips: ["maze-walls"], db: LEVEL.end },
    },
  },
};
