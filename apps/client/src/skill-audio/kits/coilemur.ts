import { COILEMUR_SHEET } from "../../sounds/skills/coilemur";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Coilemur: a magnet's hum, clanks and "zhoop"; a fourth down, buzzed. */
export const COILEMUR_SOUNDS: ChampionSounds = {
  champion: "coilemur",
  sheet: COILEMUR_SHEET,
  skills: {
    // A buzzy swipe; its weight as it lands on somebody.
    "coil-swipe": {
      cast: { clips: ["swipe-1", "swipe-2", "swipe-3"], db: LEVEL.basic },
      shots: { hit: { clips: ["swipe-body"], db: -16, yoursOnly: true } },
    },
    // The coil winds; the tail cracks; "zhoop" for whoever it drags back.
    "magnet-lash": {
      windUp: { clips: ["lash-wind"], db: LEVEL.windUp },
      cast: { clips: ["lash"], db: LEVEL.skill },
      shots: { hit: { clips: ["lash-pull"], db: LEVEL.landing } },
    },
    // "Clank"; it hums on whoever wears it; "POK!"
    "static-clamp": {
      cast: { clips: ["clamp-on"], db: LEVEL.skill },
      bed: {
        clip: "clamp-fuse",
        db: LEVEL.bed + 3,
        while: "clamp",
        rise: 0.08,
        fall: 0.05,
      },
      shots: { burst: { clips: ["clamp-blow"], db: LEVEL.landing - 2 } },
    },
    // A hook is thrown; the motif; the wire sings while it holds, a jolt at
    // each shock; too far, and "zhoop", it yanks; it twangs off.
    "live-wire": {
      windUp: { clips: ["wire-hook"], db: LEVEL.windUp },
      cast: { clips: ["wire-on"], db: LEVEL.skill },
      bed: {
        clip: "wire-taut",
        db: LEVEL.bed,
        while: "link",
        rise: 0.12,
        fall: 0.1,
      },
      shots: {
        hit: {
          clips: ["wire-jolt-1", "wire-jolt-2", "wire-jolt-3"],
          db: LEVEL.pulse,
        },
        burst: { clips: ["wire-yank"], db: LEVEL.landing - 3 },
      },
      end: { clips: ["wire-off"], db: LEVEL.end },
    },
    // A switch as big as a door; it hums, "zhoom" at each pull; the power
    // goes.
    electromagnet: {
      cast: { clips: ["magnet-on"], db: LEVEL.ultimate },
      bed: {
        clip: "magnet-hum",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.2,
        fall: 0.15,
      },
      shots: {
        tick: {
          clips: ["magnet-pull-1", "magnet-pull-2", "magnet-pull-3"],
          db: LEVEL.pulse + 1,
        },
      },
      end: { clips: ["magnet-off"], db: LEVEL.end },
    },
  },
};
