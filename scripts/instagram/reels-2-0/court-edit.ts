/**
 * The 12 Jan Reel: five courts, five tricks (court-scenes.ts), cut (README.md
 * here). Each under its own name, one trick at a time.
 */
import { ARENAS } from "../../../packages/shared/src/index";
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

/** Each take: from and for how long (s), and its court. */
const TAKES = [
  ["court-lily", 0.3, 2.9, "tide-pools"],
  ["court-kitchen", 0.3, 2.7, "ember-forge"],
  ["court-neon", 0.3, 2.7, "neon-rooftop"],
  ["court-sand", 0.3, 3.7, "sandstorm-canyon"],
  ["court-toys", 0.3, 3, "shifting-ruins"],
] as const;

export const COURT_EDITS: Record<string, Reel> = {
  "courts-12jan": {
    // The first splash on a downbeat.
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, 52) },
    hits: [],
    shots: TAKES.map(([film, from, seconds], i) => ({
      film,
      from,
      seconds,
      sound: 0,
      ...(i ? { cut: true } : {}),
    })),
    lines: TAKES.map(([, , , court], i) => ({
      text: ARENAS[court].name.toUpperCase(),
      on: [i, i] as [number, number],
      after: 0.1,
      stays: 1.7,
      top: 272,
    })),
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};
