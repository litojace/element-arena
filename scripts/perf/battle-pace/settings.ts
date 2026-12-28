import { appendFileSync } from "node:fs";
import {
  REPLAY_HEROES,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";

/** What a run measures, from the environment (README.md). */
const env = (key: string, otherwise: string) => process.env[key] ?? otherwise;

export const TAG = env("TAG", "");
export const PLAY_SECONDS = Number(env("PLAY_SECONDS", "8"));
/** Count and paint one frame in this many. */
export const EVERY = Number(env("EVERY", "12"));
/** Draw one frame in this many ticks, as a slow machine does; 0: two a tick. */
export const TICKS_A_FRAME = Number(env("TICKS_A_FRAME", "0"));
/** Paint each of those this many times; the best one counts. */
export const REPS = Number(env("REPS", "3"));
/** More skins for the worn sweep, by id. */
export const SKINS = env("SKINS", "").split(",").filter(Boolean);
export const SHOT = process.env.SHOT;
export const PROFILE = process.env.PROFILE === "1";

const mode = env("MODE", "duel") as ReplayedFight["mode"],
  worn = env("WORN", "none");
export const LOOKS = {
  aura: env("AURA", "borealis-aura"),
  skin: env("SKIN", "pyranda-goldmend"),
  pet: env("PET", "pet-quillpup-cometking"),
};
const wears = Object.fromEntries(
  Object.entries(LOOKS).filter(([kind]) => worn === kind || worn === "all"),
);
export const FIGHT: ReplayedFight = {
  mode,
  court: env("COURT", "ember-forge"),
  boss: env("BOSS", "emberwing"),
  heroes: process.env.HEROES?.split(",") ?? REPLAY_HEROES[mode],
  level: env("LEVEL", "low") as ReplayedFight["level"],
  wears,
  allWear: env("ALLWEAR", "") === "1",
  apart: Number(env("APART", "330")),
  still: env("STILL", "") === "1",
  down: env("DOWN", "").split(",").filter(Boolean).map(Number),
};

/** Adds this run's numbers to PACE_OUT, one line of JSON. */
export function record(numbers: object) {
  const { mode, level, down, heroes, allWear } = FIGHT,
    court = mode === "raid" ? FIGHT.boss : FIGHT.court,
    seats = heroes.length,
    fight = { level, mode, court, seats, worn, allWear, down };
  const line = { tag: TAG, case: process.env.CASE, ...fight, ...numbers };
  if (process.env.PACE_OUT)
    appendFileSync(process.env.PACE_OUT, JSON.stringify(line) + "\n");
  else console.log(JSON.stringify(line));
}
