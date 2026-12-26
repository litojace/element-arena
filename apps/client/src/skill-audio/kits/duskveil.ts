import { DUSKVEIL_SHEET } from "../../sounds/skills/duskveil";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Duskveil: breaths, an old lantern, a wail; "oo-OO". */
export const DUSKVEIL_SOUNDS: ChampionSounds = {
  champion: "duskveil",
  sheet: DUSKVEIL_SHEET,
  skills: {
    // A small puff with an airy tail.
    "lantern-wisp": {
      cast: { clips: ["wisp-1", "wisp-2", "wisp-3"], db: LEVEL.basic },
    },
    // A whisper slithers out, and snaps shut; whoever it reaches is hugged by
    // the feet.
    "shade-crawl": {
      cast: { clips: ["crawl-whisper"], db: LEVEL.skill },
      shots: {
        hit: {
          clips: ["crawl-grab-1", "crawl-grab-2"],
          db: LEVEL.landing - 6,
        },
      },
    },
    // Three little flames, each a step higher; each goes "poof" where it lands.
    ghostfire: {
      cast: { clips: ["ghostfire"], db: LEVEL.skill },
      shots: {
        land: {
          clips: ["ghost-poof-1", "ghost-poof-2"],
          db: LEVEL.landing - 9,
        },
      },
    },
    // It creaks onto its hook and the ghost sings; a faint flame; a clink, a
    // small "oo" and paper wings for each bat it shoots; it is blown out.
    "haunted-lantern": {
      cast: { clips: ["lantern-hang"], db: LEVEL.skill },
      bed: {
        clip: "lantern-flame",
        db: LEVEL.bed,
        while: "zone",
        rise: 0.4,
        fall: 0.15,
      },
      shots: {
        fire: {
          clips: ["lantern-wisp-1", "lantern-wisp-2", "lantern-wisp-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["lantern-out"], db: LEVEL.end },
    },
    // Cold first; "oo-OO!"; it moans as it hunts, where it is; a swipe on each
    // blow; it takes somebody, or fades with a sigh.
    "wraith-hunt": {
      windUp: { clips: ["wraith-cold"], db: LEVEL.windUp },
      cast: { clips: ["wraith-wail"], db: LEVEL.ultimate },
      bed: {
        clip: "wraith-moan",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.5,
        fall: 0.15,
      },
      shots: {
        hit: {
          clips: ["wraith-swipe-1", "wraith-swipe-2", "wraith-swipe-3"],
          db: LEVEL.pulse + 2,
        },
        burst: { clips: ["wraith-reap"], db: LEVEL.landing },
      },
      end: { clips: ["wraith-sigh"], db: LEVEL.end },
    },
  },
};
