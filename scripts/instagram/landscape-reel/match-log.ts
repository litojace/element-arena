/** The match's real numbers, frame by frame (dump.ts), for the panel. */
import { readFileSync } from "node:fs";
import type { CharacterId } from "../../../packages/shared/src/index";
import { OUT } from "./plan";

export type MatchLog = {
  round: number;
  /** Rounds that win the match. */
  toWin: number;
  /** The seat that wins it. */
  winner: number;
  fighters: {
    name: string;
    champion: CharacterId;
    element: string;
    /** Health at the round's start. */
    full: number;
    /** Rounds won before this one. */
    wins: number;
  }[];
  /** Seconds left on the round's clock, and each one's health. */
  frames: { left: number; hp: number[] }[];
};

export const matchLog = (take: string): MatchLog =>
  JSON.parse(readFileSync(`${OUT}/dumps/${take}-match.json`, "utf8"));
