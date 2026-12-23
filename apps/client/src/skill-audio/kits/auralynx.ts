import { AURALYNX_SHEET } from "../../sounds/skills/auralynx";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Auralynx: struck crystal and a temple gong; a gong's fifth. */
export const AURALYNX_SOUNDS: ChampionSounds = {
  champion: "auralynx",
  sheet: AURALYNX_SHEET,
  skills: {
    // A knuckle on glass.
    "prism-jab": {
      cast: { clips: ["jab-1", "jab-2", "jab-3"], db: LEVEL.basic },
    },
    // A shard rings and flies off; it breaks on whatever it meets.
    "prism-shot": {
      cast: { clips: ["shard-fling"], db: LEVEL.skill },
      shots: {
        land: {
          clips: ["shard-break-1", "shard-break-2"],
          db: LEVEL.landing - 8,
        },
      },
    },
    // Thud and crack together; the paw breaks up, shards tinkling down.
    "shatter-paw": {
      cast: { clips: ["paw-smash"], db: LEVEL.skill },
    },
    // "Shing"; it hums while the guard is up; the gong's fifth answers a blow
    // it takes; it folds with a click.
    "facet-guard": {
      cast: { clips: ["guard-shing"], db: LEVEL.skill },
      bed: {
        clip: "guard-hum",
        db: LEVEL.bed,
        while: "counter",
        rise: 0.2,
        fall: 0.08,
      },
      shots: {
        guard: {
          clips: ["guard-ring-1", "guard-ring-2"],
          db: LEVEL.landing - 2,
        },
      },
      end: { clips: ["guard-fold"], db: LEVEL.end },
    },
    // Crystals creak up; the gong, and it snaps shut; it rings while it
    // stands; it breaks into shards.
    "crystal-cage": {
      windUp: { clips: ["cage-rise"], db: LEVEL.windUp },
      cast: { clips: ["cage-gong"], db: LEVEL.ultimate },
      bed: {
        clip: "cage-ring",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.4,
        fall: 0.1,
      },
      end: { clips: ["cage-break"], db: LEVEL.end + 3 },
    },
  },
};
