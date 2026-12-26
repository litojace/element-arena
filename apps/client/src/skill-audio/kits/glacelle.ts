import { GLACELLE_SHEET } from "../../sounds/skills/glacelle";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Glacelle: glass, creaking ice and a cold breath; "ting-ting", falling. */
export const GLACELLE_SOUNDS: ChampionSounds = {
  champion: "glacelle",
  sheet: GLACELLE_SHEET,
  skills: {
    // "Tink."
    "rime-shard": {
      cast: { clips: ["shard-1", "shard-2", "shard-3"], db: LEVEL.basic },
    },
    // A creak; it races out; thin ice groans, frost nips at each pulse; it
    // breaks up.
    "black-ice": {
      windUp: { clips: ["ice-creak"], db: LEVEL.windUp },
      cast: { clips: ["ice-spread"], db: LEVEL.skill },
      bed: {
        clip: "ice-groan",
        db: LEVEL.bed,
        while: "zone",
        rise: 0.2,
        fall: 0.12,
      },
      shots: {
        tick: {
          clips: ["ice-nip-1", "ice-nip-2", "ice-nip-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["ice-break"], db: LEVEL.end },
    },
    // Petals crackle open, just as long as they take to freeze; crack,
    // "ting-ting".
    "frost-bloom": {
      windUp: { clips: ["bloom-seed"], db: LEVEL.windUp },
      cast: { clips: ["bloom-open"], db: LEVEL.skill - 2 },
      shots: {
        tick: {
          clips: ["bloom-freeze-1", "bloom-freeze-2"],
          db: LEVEL.landing,
        },
      },
    },
    // A breath out, held while she blows; a chill with each hit.
    "frost-breath": {
      cast: { clips: ["breath-out"], db: LEVEL.skill },
      bed: {
        clip: "breath-blow",
        db: LEVEL.bed + 3,
        while: "breath",
        rise: 0.12,
        fall: 0.08,
      },
      shots: {
        hit: {
          clips: ["breath-chill-1", "breath-chill-2", "breath-chill-3"],
          db: LEVEL.pulse,
        },
      },
      end: { clips: ["breath-end"], db: LEVEL.end },
    },
    // The cold drawn in; the gust and the motif; it howls, ice in each
    // sting; snow settles.
    whiteout: {
      windUp: { clips: ["white-inhale"], db: LEVEL.windUp },
      cast: { clips: ["white-gust"], db: LEVEL.ultimate },
      bed: {
        clip: "white-howl",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.3,
        fall: 0.15,
      },
      shots: {
        tick: {
          // The first freezes: ice grows. Permafrost's last is the eighth.
          clips: [
            "white-freeze",
            "white-sting-2",
            "white-sting-3",
            "white-sting-1",
            "white-sting-2",
            "white-sting-3",
            "white-sting-1",
            "white-sting-2",
          ],
          db: LEVEL.pulse + 2,
          pick: "nth",
        },
      },
      end: { clips: ["white-settle"], db: LEVEL.end },
    },
  },
};
