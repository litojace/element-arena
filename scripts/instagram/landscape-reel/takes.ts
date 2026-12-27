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
};

export const TAKES: Record<string, Take> = {
  /**
   * All four are on two wins. Duskveil's reaper hunts sunbara, who drops to
   * 5 % and hangs on while mystowl's 93 % melts: 13 % against 12 % in the
   * last seconds, and mystowl's ultimate ends it.
   */
  canyon: {
    of: {
      seed: 12,
      match: 470,
      picks: ["mystowl", "sunbara", "duskveil", "glacelle"],
      arena: "sandstorm-canyon",
    },
    from: 9502 + 160 + 8,
    to: 9502 + 967,
    names: ["kairo_22", "tofu_tank", "sleepyfox", "ghostie_"],
    opensOn: [1, 2],
    line: ["One round left.", "Run, tofu_tank!"],
  },
};
