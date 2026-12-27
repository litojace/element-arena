import { TIDEFIN_SHEET } from "../../sounds/skills/tidefin";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Tidefin: squirts, splashes and bubbles; "bloop-bloop", rising. */
export const TIDEFIN_SOUNDS: ChampionSounds = {
  champion: "tidefin",
  sheet: TIDEFIN_SHEET,
  skills: {
    // A quick squirt.
    "tide-needle": {
      cast: { clips: ["needle-1", "needle-2", "needle-3"], db: LEVEL.basic },
    },
    // A slurp latches on; a straw gurgles as long as the link; a bubble up
    // the line at each drain, a step higher each time; a wet pop lets go.
    "gill-siphon": {
      cast: { clips: ["siphon-slurp"], db: LEVEL.skill },
      bed: {
        clip: "siphon-gurgle",
        db: LEVEL.bed + 1,
        while: "link",
        rise: 0.12,
        fall: 0.1,
      },
      shots: {
        hit: {
          clips: [
            "siphon-sip-1",
            "siphon-sip-2",
            "siphon-sip-3",
            "siphon-sip-4",
            "siphon-sip-5",
            "siphon-sip-6",
          ],
          db: LEVEL.pulse,
          pick: "nth",
        },
      },
      end: { clips: ["siphon-off"], db: LEVEL.end + 2 },
    },
    // A swoosh of spray; a slap for whoever is in the way.
    "river-dash": {
      cast: { clips: ["dash"], db: LEVEL.skill },
      shots: { hit: { clips: ["dash-slap-1", "dash-slap-2"], db: -17 } },
    },
    // "Bloop-bloop"; the double bubbles while it stands, and bursts.
    "tide-double": {
      cast: { clips: ["double-out"], db: LEVEL.skill },
      bed: {
        clip: "double-bob",
        db: LEVEL.bed - 3,
        while: "double",
        rise: 0.3,
        fall: 0.1,
      },
      end: { clips: ["double-pop"], db: LEVEL.end + 2 },
    },
    // The sea pulls back; it comes down; water rolls as long as the walls
    // do, a slap each time it takes somebody; it drains away.
    "riptide-wave": {
      windUp: { clips: ["wave-swell"], db: LEVEL.windUp },
      cast: { clips: ["wave-crash"], db: LEVEL.ultimate },
      bed: {
        clip: "wave-roll",
        db: LEVEL.ultimateBed,
        while: "zone",
        rise: 0.4,
        fall: 0.2,
      },
      shots: {
        hit: { clips: ["wave-slap-1", "wave-slap-2"], db: LEVEL.landing },
      },
      end: { clips: ["wave-drain"], db: LEVEL.end },
    },
  },
};
