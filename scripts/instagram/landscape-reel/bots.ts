/**
 * Who plays the sideways Reel's matches (README.md here): the game's own
 * human-like bot, its walking steadied for film (steady-brain.ts), on the
 * game's own server code. Nothing is staged: no cue, no script, no health
 * held up.
 */
import { BotBrain } from "../../../apps/server/src/bot";
import type { ArenaId, CharacterId } from "../../../packages/shared/src/index";
import { SteadyBrain } from "../../app-store/preview/steady-brain";
import { promoArena, type Brain } from "../../pvp-video/match";

const human: Brain = (id, seed) =>
  new SteadyBrain(
    new BotBrain(id, "human", seed) as never,
  ) as unknown as BotBrain;

export type Match = {
  seed: number;
  match: number;
  picks: CharacterId[];
  arena: ArenaId;
};

/** The free-for-all of four that `m` names: the same one each time. */
export const playMatch = (m: Match) =>
  promoArena(m.seed, m.match, m.picks, m.arena, "ffa", false, human);
