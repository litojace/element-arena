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
};

export const TAKES: Record<string, Take> = JSON.parse(
  process.env.TAKES ?? "{}",
);

/** What the opening asks. */
export const LINE = ["One round left.", "Who takes it?"];
