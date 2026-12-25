/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Battle } from "../../app-store/preview/battle-sim";

export type Scene = {
  /** The bots' seed, once a take is chosen by eye; cast.ts tries many without. */
  seed?: number;
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Frames of play before filming (the art loads, the bots close in). */
  warm: number;
  /** A cue below 0 s falls in the warm-up: a slow skill lands in the picture. */
  cues: [seconds: number, seat: string, slot: number][];
  /** The hit the shot is about, and when it must land (s). */
  lands: { ability: string; from: number; to: number };
  /** The world height the picture shows, at the closest and the widest. */
  camera: { closest: number; widest: number };
  /** Whether ultimates' names show: only where they stand clear of every face. */
  ultNames: boolean;
};

export const SCENES: Record<string, Scene> = {
  // Reel 1's opening: a bunny with a mallet drops a moon on a tortoise.
  "roster-duel": {
    seed: 222,
    battle: {
      kind: "pvp",
      mode: "duel",
      arena: "classic",
      fighters: [
        ["moonpie_", "astrabun"],
        ["tofu_tank", "terradon"],
      ],
      floors: [0.4, 0.4],
      starts: [
        [800, 660],
        [800, 380],
      ],
    },
    seconds: 3.2,
    warm: 75,
    cues: [[-1, "me", ULT_SLOT]],
    lands: { ability: "full-moon", from: 0.35, to: 0.8 },
    camera: { closest: 390, widest: 510 },
    ultNames: true,
  },
  // Its last shot: four at once, all close fighters so one upright picture
  // holds them, and an octopus calls up its kraken in the middle.
  "roster-brawl": {
    seed: 238,
    battle: {
      kind: "pvp",
      mode: "ffa",
      arena: "frostbite-lake",
      fighters: [
        ["inkling", "shadopus"],
        ["socks", "coilemur"],
        ["biscuit", "wombolder"],
        ["pebble", "auralynx"],
      ],
      floors: [0.5, 0.4, 0.4, 0.4],
      starts: [
        [800, 560],
        [730, 450],
        [870, 450],
        [800, 360],
      ],
    },
    seconds: 2.6,
    warm: 45,
    cues: [[-0.4, "me", ULT_SLOT]],
    lands: { ability: "kraken-grasp", from: 0.2, to: 0.7 },
    camera: { closest: 420, widest: 600 },
    ultNames: false,
  },
};
