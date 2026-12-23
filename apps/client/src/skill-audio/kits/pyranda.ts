import { PYRANDA_SHEET } from "../../sounds/skills/pyranda";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Pyranda: soft "pomf"s, popcorn and embers; a falling whistle. */
export const PYRANDA_SOUNDS: ChampionSounds = {
  champion: "pyranda",
  sheet: PYRANDA_SHEET,
  skills: {
    // "Pomf."
    "ember-lob": {
      cast: { clips: ["lob-1", "lob-2", "lob-3"], db: LEVEL.basic },
    },
    // "Thoomp", a whistle all the way down, and it lands.
    "chestnut-mortar": {
      cast: { clips: ["mortar-launch"], db: LEVEL.skill },
      shots: {
        tick: {
          clips: ["mortar-land-1", "mortar-land-2"],
          db: LEVEL.landing + 1,
        },
      },
    },
    // Scattered; embers for as long as they glow; a kernel pops with each
    // of the eight burns.
    "hot-coals": {
      cast: { clips: ["coals-scatter"], db: LEVEL.skill },
      bed: {
        clip: "coals-glow",
        db: LEVEL.bed + 2,
        while: "zone",
        rise: 0.3,
        fall: 0.3,
      },
      shots: {
        tick: {
          clips: ["coals-pop-1", "coals-pop-2", "coals-pop-3", "coals-pop-4"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["coals-out"], db: LEVEL.end - 2 },
    },
    // "Fwoom"; it burns while it stands, scorches who touches it, and eats
    // shots with a "fsst".
    "ember-curtain": {
      cast: { clips: ["curtain-rise"], db: LEVEL.skill },
      bed: {
        clip: "curtain-burn",
        db: LEVEL.bed + 1,
        while: "zone",
        rise: 0.25,
        fall: 0.25,
      },
      shots: {
        hit: { clips: ["curtain-scorch-1", "curtain-scorch-2"], db: -17 },
        eat: { clips: ["curtain-eat-1", "curtain-eat-2"], db: -17 },
      },
      end: { clips: ["curtain-out"], db: LEVEL.end },
    },
    // Loaded, five away at once, five whistles down, five blasts walking
    // off, embers.
    "chestnut-storm": {
      windUp: { clips: ["storm-load"], db: LEVEL.windUp },
      cast: { clips: ["storm-volley"], db: -12.5 },
      shots: {
        tick: {
          clips: [
            "storm-blast-1",
            "storm-blast-2",
            "storm-blast-3",
            "storm-blast-4",
            "storm-blast-5",
          ],
          db: LEVEL.ultimate - 1,
          pick: "nth",
        },
      },
      end: { clips: ["storm-embers"], db: LEVEL.end - 2 },
    },
  },
};
