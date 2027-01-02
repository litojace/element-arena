import { winFeats } from "./achievements/win-feats.js";
import type { MatchSummary } from "../../../packages/shared/src/accounts.js";
import type { Arena } from "./simulation.js";

/**
 * The record of a finished match that every player in it reports. It must be
 * identical for everyone (the database only counts a match once all humans
 * submit the same summary), so it is built once, here, by the server.
 */
export function matchSummary(
  arena: Arena,
  accountOf: (fighterId: string) => string | null,
): MatchSummary {
  if (arena.mode === "raid")
    throw new Error("Raids never enter the PvP match ledger.");
  const bot = [...arena.bots.values()][0]?.difficulty ?? null;
  const summary: MatchSummary = {
    v: 1,
    mode: arena.mode,
    arena: arena.arenaId,
    bot,
    winnerTeam: arena.winnerTeam,
    rounds: [...arena.roundLog],
    players: arena.players.map((p) => ({
      account: arena.bots.has(p.id) ? null : accountOf(p.id),
      name: p.name,
      character: p.character,
      team: arena.teamOf(p),
      dealt: Math.round(p.stats.dealt),
      kos: p.stats.kos ?? 0,
      combos: p.stats.combos ?? 0,
      skills: { ...arena.skillLog.get(p.id) },
      ...winFeats(arena, p),
    })),
  };
  // The database turns away a summary over 6,000 characters, and the match
  // would not be saved at all: a long Roulette can use many skills, so the
  // skill counts go first when it would come near that.
  if (jsonbLength(summary) > SUMMARY_BUDGET)
    for (const p of summary.players) delete p.skills;
  return summary;
}

/** Characters the summary may take as jsonb text (the database's limit is 6,000). */
export const SUMMARY_BUDGET = 5500;
/**
 * Its length as Postgres prints jsonb (`char_length(summary::text)`): JSON
 * with a space after every key's colon and every comma between items.
 */
export function jsonbLength(value: unknown) {
  const json = JSON.stringify(value);
  let extra = 0,
    quoted = false;
  for (let i = 0; i < json.length; i++) {
    const c = json[i];
    if (quoted) {
      if (c === "\\") i++;
      else if (c === '"') quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ":" || c === ",") extra++;
  }
  return json.length + extra;
}

/** Finished matches waiting for their players to report them. */
export class MatchLedger {
  private entries = new Map<
    string,
    {
      summary: MatchSummary;
      expires: number;
      /** When the match ended (epoch ms). */
      ended: number;
      /** Its players who haven't filed it yet. */
      unfiled: Set<string>;
    }
  >();
  constructor(private ttlMs = 60 * 60 * 1000) {}
  add(id: string, summary: MatchSummary, now = Date.now()) {
    this.prune();
    const unfiled = new Set(
      summary.players.flatMap((p) => (p.account ? [p.account] : [])),
    );
    this.entries.set(id, {
      summary,
      expires: now + this.ttlMs,
      ended: now,
      unfiled,
    });
  }
  /** The summary, if `accountId` played in the match. */
  forPlayer(id: string, accountId: string) {
    const entry = this.entries.get(id);
    if (!entry || entry.expires < Date.now()) return undefined;
    return entry.summary.players.some((p) => p.account === accountId)
      ? entry.summary
      : undefined;
  }
  /** `accountId`'s game has sent the match to be saved. */
  filed(id: string, accountId: string) {
    this.entries.get(id)?.unfiled.delete(accountId);
  }
  /**
   * Players who haven't filed a match that ended less than `graceMs` ago. A
   * server being replaced waits for them (drain, server.ts): the summary
   * lives only in this process, and the new server can't file it.
   */
  unfiled(graceMs: number, now = Date.now()) {
    let count = 0;
    for (const entry of this.entries.values())
      if (now - entry.ended < graceMs) count += entry.unfiled.size;
    return count;
  }
  prune() {
    const now = Date.now();
    for (const [id, e] of this.entries)
      if (e.expires < now) this.entries.delete(id);
  }
}
