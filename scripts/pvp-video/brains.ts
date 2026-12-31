/**
 * Who plays a filmed match (match.ts `brain`): one of the game's own bot
 * levels, its walking steadied for film unless asked not to (a bot's step
 * trembles, and on film that reads as jerky). Its aim, skills and dodges are
 * the bot's own.
 */
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";
import { SteadyBrain } from "../app-store/preview/steady-brain.ts";
import type { Brain } from "./match.ts";

/** The levels a film may ask for: the two that measure balance, and Hard. */
export const FILM_LEVELS = ["expert", "human", "hard"] as const;
export type FilmLevel = (typeof FILM_LEVELS)[number] & BotLevel;

export function filmLevel(asked: string | undefined): FilmLevel {
  const level = FILM_LEVELS.find((l) => l === (asked ?? "expert"));
  if (!level)
    throw new Error(`bot level "${asked}": ${FILM_LEVELS.join(", ")}`);
  return level;
}

export const brainOf =
  (level: FilmLevel, steady = false): Brain =>
  (id, seed) => {
    const bot = new BotBrain(id, level, seed);
    return steady
      ? (new SteadyBrain(bot as never) as unknown as BotBrain)
      : bot;
  };
