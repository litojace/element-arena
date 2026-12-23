import { SUNBARA_SHEET } from "../../sounds/skills/sunbara";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Sunbara: warm pops, cosy bubbling water; a soft major third up. */
export const SUNBARA_SOUNDS: ChampionSounds = {
  champion: "sunbara",
  sheet: SUNBARA_SHEET,
  skills: {
    // A warm cork.
    sunseed: {
      cast: { clips: ["seed-1", "seed-2", "seed-3"], db: LEVEL.basic },
    },
    // A juicy "boing"; it bursts where it lands.
    "yuzu-toss": {
      cast: { clips: ["yuzu-throw"], db: LEVEL.skill - 2 },
      shots: {
        land: { clips: ["yuzu-splash-1", "yuzu-splash-2"], db: LEVEL.landing },
      },
    },
    // A plop and the motif; it simmers, a fat bubble with each heal; steam.
    "warm-spring": {
      cast: { clips: ["spring-open"], db: LEVEL.skill },
      bed: {
        clip: "spring-simmer",
        db: LEVEL.bed,
        while: "zone",
        rise: 0.25,
        fall: 0.2,
      },
      shots: {
        tick: {
          clips: ["spring-bubble-1", "spring-bubble-2", "spring-bubble-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["spring-sigh"], db: LEVEL.end },
    },
    // Dawn, all at once.
    daybreak: { cast: { clips: ["day-burst"], db: LEVEL.skill } },
    // The motif climbs into a chord; light hums along the link, beating with
    // its healing; it lets go, falling.
    sunlink: {
      cast: { clips: ["link-catch"], db: LEVEL.ultimate },
      bed: {
        clip: "link-light",
        db: LEVEL.ultimateBed,
        while: "link",
        rise: 0.3,
        fall: 0.12,
      },
      end: { clips: ["link-off"], db: LEVEL.end },
    },
  },
};
