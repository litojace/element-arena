import { MOSSLOTH_SHEET } from "../../sounds/skills/mossloth";
import type { ChampionSounds } from "../kit";
import { LEVEL } from "./levels";

/** Mossloth: sprouts, creaks and a dragging clock; a slow third down. */
export const MOSSLOTH_SOUNDS: ChampionSounds = {
  champion: "mossloth",
  sheet: MOSSLOTH_SHEET,
  skills: {
    // "Ptoo."
    "seed-spit": {
      cast: { clips: ["spit-1", "spit-2", "spit-3"], db: LEVEL.basic },
    },
    // Patted in; it grows twice; roots snap up, more the more it has grown.
    // Quiet while it waits (15 s): the seed is a trap, not a hum.
    seedling: {
      cast: { clips: ["seed-plant"], db: LEVEL.skill },
      shots: {
        // Its first growth is stage 1.
        grow: {
          clips: ["seed-grow-1", "seed-grow-1", "seed-grow-2"],
          db: -22,
          pick: "nth",
        },
        burst: {
          clips: ["seed-snap-1", "seed-snap-2", "seed-snap-3"],
          db: LEVEL.landing,
          pick: "nth",
        },
      },
    },
    // The motif sags as a tape does; a clock drags while the bubble holds;
    // it pops and time runs again.
    "sloth-time": {
      cast: { clips: ["time-slow"], db: LEVEL.skill },
      bed: {
        clip: "time-tick",
        db: LEVEL.bed + 3,
        while: "zone",
        rise: 0.25,
        fall: 0.12,
      },
      end: { clips: ["time-pop"], db: LEVEL.end + 1 },
    },
    // A long lazy reach, and "bloop": two bodies pass each other. Nobody in
    // reach: only the reach.
    "lazy-swap": {
      cast: { clips: ["swap-reach"], db: LEVEL.skill - 2 },
      shots: { burst: { clips: ["swap-bloop"], db: LEVEL.landing } },
    },
    // The ground stirs and bursts; leaves while the garden grows, a shoot
    // with each of its five pulses; the roots close.
    overgrowth: {
      windUp: { clips: ["garden-stir"], db: LEVEL.windUp },
      cast: { clips: ["garden-burst"], db: LEVEL.ultimate },
      bed: {
        clip: "garden-grow",
        db: LEVEL.ultimateBed - 2,
        while: "zone",
        rise: 0.3,
        fall: 0.15,
      },
      shots: {
        tick: {
          clips: [
            "garden-shoot-1",
            "garden-shoot-2",
            "garden-shoot-3",
            "garden-shoot-4",
            "garden-shoot-5",
          ],
          db: LEVEL.pulse + 2,
          pick: "nth",
        },
      },
      end: { clips: ["garden-roots"], db: LEVEL.landing + 2 },
    },
  },
};
