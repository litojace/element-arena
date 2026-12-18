/**
 * The previews' fights: who fights where, how long each is filmed, and
 * when an ultimate is cued (seconds into the filmed part, seat). The bots'
 * seed for each is picked by casting (cast.ts, cast-picks.json).
 */
import type { Battle } from "./battle-sim";

export type Fight = {
  battle: Battle;
  /** Seconds filmed after the warm-up. */
  seconds: number;
  ults: [seconds: number, seat: string][];
};

/** Frames of play before filming starts (the bots close in). */
export const WARM = 75;

export const FIGHTS: Record<string, Fight> = {
  // Free-for-all: the hook and the chaos after the 2v2.
  ffa: {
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
};
