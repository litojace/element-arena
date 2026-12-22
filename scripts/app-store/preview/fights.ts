/**
 * The previews' fights: who fights where, how long each is filmed, and
 * when an ultimate is cued (seconds into the filmed part, seat). The bots'
 * seed for each is picked by casting (cast.ts, cast-picks.json).
 */
import type { Battle } from "./battle-sim";

export type Fight = {
  battle: Battle;
  /**
   * How far the director (director.ts) may push the game camera in, and
   * whether it frames the whole party (a raid, the Spire) or the fight
   * round the fighter it follows.
   */
  camera: { maxZoom: number; wholeParty?: boolean };
  /** Seconds filmed after the warm-up. */
  seconds: number;
  ults: [seconds: number, seat: string][];
};

/** Frames of play before filming starts (the bots close in). */
export const WARM = 75;

export const FIGHTS: Record<string, Fight> = {
  // Free-for-all: the hook and the chaos after the 2v2.
  ffa: {
    camera: { maxZoom: 1.5 },
    battle: {
      kind: "pvp",
      mode: "ffa",
      arena: "ember-forge",
      fighters: [
        ["Blaze", "pyranda"],
        ["Zap", "voltkit"],
        ["Frost", "glacelle"],
        ["Ink", "shadopus"],
      ],
    },
    seconds: 8,
    ults: [
      [1.2, "p2"],
      [4.6, "p3"],
      [5.4, "me"],
    ],
  },
  // A duel ending on Pyranda's Chestnut Storm.
  duel: {
    camera: { maxZoom: 1.6 },
    battle: {
      kind: "pvp",
      mode: "duel",
      arena: "tide-pools",
      fighters: [
        ["Blaze", "pyranda"],
        ["Frost", "cindrake"],
      ],
      floors: [0.45, 0.2],
    },
    seconds: 8,
    ults: [[5.2, "me"]],
  },
  teams: {
    camera: { maxZoom: 1.45 },
    battle: {
      kind: "pvp",
      mode: "teams",
      arena: "shifting-ruins",
      fighters: [
        ["Blaze", "pyranda"],
        ["Zap", "voltkit"],
        ["Moss", "halcyra"],
        ["Hoot", "tidefin"],
      ],
    },
    seconds: 5,
    ults: [
      [1.0, "p3"],
      [2.6, "p2"],
    ],
  },
  // Cragmuff (id grumblecrag) and a party of four.
  raid: {
    camera: { maxZoom: 1.3, wholeParty: true },
    battle: {
      kind: "raid",
      boss: "grumblecrag",
      fighters: [
        ["Blaze", "pyranda"],
        ["Frost", "glacelle"],
        ["Moss", "wombolder"],
        ["Hoot", "lumoth"],
      ],
      floors: [0.5, 0.5, 0.5, 0.5],
    },
    seconds: 7,
    ults: [
      [2.0, "p2"],
      [3.4, "me"],
      [4.6, "p4"],
    ],
  },
  // An elite floor of the Spire: Echo Captain Mystowl, reinforcements and
  // falling stars, a party of three climbing. The HUD shows the floor.
  spire: {
    camera: { maxZoom: 1.35, wholeParty: true },
    battle: {
      kind: "spire",
      floor: 35,
      fighters: [
        ["Blaze", "pyranda"],
        ["Frost", "glacelle"],
        ["Moss", "wombolder"],
      ],
      floors: [0.5, 0.5, 0.5],
    },
    seconds: 5,
    ults: [
      [1.0, "p2"],
      [2.2, "me"],
    ],
  },
};
