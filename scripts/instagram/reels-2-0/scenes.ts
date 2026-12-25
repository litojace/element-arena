/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Battle } from "../../app-store/preview/battle-sim";

export type Scene = {
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  /** Frames of play before filming (the art loads, the bots close in). */
  warm: number;
  cues: [seconds: number, seat: string, slot: number][];
  /** The world height the picture shows, at the closest and the widest. */
  camera: { closest: number; widest: number };
};

export const SCENES: Record<string, Scene> = {
  // Reel 1's opening: a bunny with a mallet drops a moon on a tortoise.
  "roster-duel": {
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
    seconds: 4,
    warm: 45,
    cues: [[0.1, "me", ULT_SLOT]],
    camera: { closest: 400, widest: 600 },
  },
};
