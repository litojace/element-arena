/**
 * The stretches of real matches this Reel is filmed from (README.md here),
 * found by choose.ts and then looked at. A match plays the same each time
 * from its seed, its number, its fighters and its court.
 */
import type { Match } from "./bots";

export type Take = {
  of: Match;
  /** Match ticks: the film's first, and the last blow's. */
  from: number;
  to: number;
  /** The names over the four, from ../../pvp-video/names.json. */
  names: [string, string, string, string];
  /** The seats the upright window looks at, before all four. */
  opensOn: number[];
  /** The opening's big line. */
  line: string[];
  /** The victory from the Shop the winner wears (skins/signature). */
  victory: string;
};

export const TAKES: Record<string, Take> = {
  /**
   * Three are on two wins. Sunbara opens its spring three times and fights from
   * inside it; it and lumoth wear each other down to 2 % against 1 %, and
   * lumoth has the last blow. (The first take, on the canyon, was played
   * before bots learned to stay in their spring, #1950: owner, 29 Dec, "tại
   * sao sunbara vẫn ngốc".)
   */
  pools: {
    of: {
      seed: 23,
      match: 485,
      picks: ["pyranda", "sunbara", "lumoth", "terradon"],
      arena: "tide-pools",
    },
    from: 6637,
    to: 7554,
    names: ["lil_ember", "tofu_tank", "moonpie_", "noodlecat"],
    opensOn: [1, 2],
    line: ["One round left.", "Go, tofu_tank!"],
    victory: "festival-victory",
  },
};
