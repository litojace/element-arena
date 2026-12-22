import { WOMBOLDER_SHEET } from "../../sounds/skills/wombolder";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Wombolder: a fluffy rump, dirt and boulders; "dun-dun". */
export const WOMBOLDER_SOUNDS: ChampionSounds = {
  champion: "wombolder",
  sheet: WOMBOLDER_SHEET,
  skills: {
    // "Bwump."
    "rump-bump": {
      cast: { clips: ["rump-1", "rump-2", "rump-3"], db: LEVEL.basic },
    },
    // Claws in; it digs for as long as it charges; a bump on whoever it meets.
    "burrow-rush": {
      cast: { clips: ["rush-start"], db: LEVEL.skill },
      bed: {
        clip: "rush-dig",
        db: LEVEL.bed + 6,
        while: "rush",
        rise: 0.04,
        fall: 0.06,
      },
      shots: {
        burst: { clips: ["rush-bump-1", "rush-bump-2"], db: LEVEL.landing },
      },
    },
    // Leaves whir out, turn, and come home to be caught.
    "bush-boomerang": {
      cast: { clips: ["bush-throw"], db: LEVEL.skill },
      bed: {
        clip: "bush-whir",
        db: LEVEL.bed + 4,
        while: "boomerang",
        rise: 0.08,
        fall: 0.06,
      },
      shots: { turn: { clips: ["bush-turn"], db: LEVEL.pulse } },
      end: { clips: ["bush-catch"], db: LEVEL.end },
    },
    // "Dun-dun, hmph"; it grumbles while it is braced; a snort.
    "grudge-thump": {
      cast: { clips: ["grudge-stomp"], db: LEVEL.skill },
      bed: {
        clip: "grudge-grumble",
        db: LEVEL.bed,
        while: "brace",
        rise: 0.3,
        fall: 0.12,
      },
      end: { clips: ["grudge-snort"], db: LEVEL.end },
    },
    // The ground grumbles; the hillside goes, boulders roll for the whole
    // rush; it erupts on whoever it hits; stones settle.
    landslide: {
      windUp: { clips: ["slide-rumble"], db: LEVEL.windUp },
      cast: { clips: ["slide-go"], db: LEVEL.ultimate },
      bed: {
        clip: "slide-roll",
        db: LEVEL.ultimateBed + 3,
        while: "rush",
        rise: 0.05,
        fall: 0.08,
      },
      shots: { burst: { clips: ["slide-crash"], db: LEVEL.ultimate - 1 } },
      end: { clips: ["slide-settle"], db: LEVEL.end },
    },
  },
};
