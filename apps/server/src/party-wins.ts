/**
 * A raid or a Spire floor won with friends: who took part, and saving it
 * (packages/shared/src/party-wins.ts, docs/party-wins.md).
 */
import {
  addPartyAward,
  tookPart,
  type PartyWinAward,
  type PartyWinReceipt,
} from "../../../packages/shared/src/party-wins.js";
import {
  isRaider,
  type RaidBossId,
} from "../../../packages/shared/src/raid.js";
import type { RaidArena } from "./raid.js";

/**
 * The raiders who earned this fight's win themselves: still here at the end
 * (connected, not left, no bot playing for them) and with their own share of
 * the damage or of the help. Fighter ids, in the party's order.
 */
export function raidersWhoTookPart(arena: RaidArena): string[] {
  const { boss, partySize, standIns, contributions } = arena.raid;
  const party = {
    damage: arena.work.partyDamage(contributions),
    size: partySize,
    boss,
  };
  return arena
    .heroes()
    .filter(
      (p) =>
        p.connected &&
        !p.out &&
        !standIns?.includes(p.id) &&
        tookPart(arena.work.own(p.id, contributions), party),
    )
    .map((p) => p.id);
}

/** What was won: a raid, or one floor of a climb. */
export type PartyWin =
  | { runId: string; kind: "raid"; boss: RaidBossId }
  | { runId: string; kind: "spire"; floor: number };
/** What saving a win needs from the server. */
export interface PartyWinSaver {
  /** Each fighter's account in this room. */
  accountOf: (fighterId: string) => string | undefined;
  /** Stores the win and answers for each account; missing without storage. */
  record?: (
    receipt: PartyWinReceipt,
  ) => Promise<(PartyWinAward & { accountId: string })[]>;
  /** The answer is in the room's state: send it, and refresh these accounts. */
  saved: (accountIds: string[]) => void;
  failed: (win: PartyWin, error: unknown) => void;
}

/**
 * Save a win of a party of two or more; a solo win has nothing to save. Who
 * took part is read now, before the next floor starts its own count. The
 * answer goes to `raid.partyWin`, for the results to show.
 */
export async function savePartyWin(
  arena: RaidArena,
  win: PartyWin,
  saver: PartyWinSaver,
) {
  if (!saver.record || arena.raid.partySize < 2) return;
  const took = new Set(raidersWhoTookPart(arena));
  const fighterOf = new Map<string, string>();
  const players: PartyWinReceipt["players"] = [];
  for (const p of arena.players.filter(isRaider)) {
    const accountId = saver.accountOf(p.id);
    if (!accountId) continue;
    fighterOf.set(accountId, p.id);
    players.push({ accountId, tookPart: took.has(p.id) });
  }
  if (players.length < 2) return;
  // A rematch or a new climb starts its own list (RaidArena.start).
  const awards = (arena.raid.partyWin ??= {});
  try {
    for (const { accountId, ...award } of await saver.record({
      ...win,
      players,
    })) {
      const id = fighterOf.get(accountId);
      if (id) awards[id] = addPartyAward(awards[id], award);
    }
    saver.saved(players.map((p) => p.accountId));
  } catch (error) {
    saver.failed(win, error);
  }
}
