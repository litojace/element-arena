/**
 * How a winner won, for the achievements: sent in the match's summary, so the
 * database counts it by the same rule as the win itself (three a day against
 * one person; arena_match_counts). Each is the counter `wins-with:<feat>`: a
 * new one is a line here and its name in docs/achievements-server.md.
 */
import {
  fullHealthOf,
  type Fighter,
} from "../../../../packages/shared/src/index.js";
import type { Arena } from "../simulation.js";

const FEATS: Readonly<Record<string, (arena: Arena, p: Fighter) => boolean>> = {
  /** Everyone a random fighter each round. */
  roulette: (arena) => arena.mutators.has("random"),
  /** Standing at the end with under a tenth of full health. */
  "low-health": (arena, p) =>
    p.hp > 0 && p.hp < fullHealthOf(p, arena.mode, arena.players.length) / 10,
  "no-ultimate": (_arena, p) => !p.stats.ults,
  /** Basic attacks alone: an ultimate is a skill too. */
  "no-skill": (_arena, p) => p.stats.skills === 0,
};

/** Nothing for who didn't win, or won because the others left at once. */
export function winFeats(arena: Arena, p: Fighter): { feats?: string[] } {
  if (arena.teamOf(p) !== arena.winnerTeam || !arena.roundLog.length) return {};
  const feats = Object.keys(FEATS).filter((feat) => FEATS[feat](arena, p));
  return feats.length ? { feats } : {};
}
