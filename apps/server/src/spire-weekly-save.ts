/**
 * Saving the weekly challenge: each floor a party clears is stored at once
 * (the rest of the challenge may still fail), and what the database gave for
 * it goes into the room's state for the screens. The climb's own floors are
 * saved in server.ts (saveSpireFloors).
 */
import type { SpireSetReceipt } from "../../../packages/shared/src/spire-floor-set.js";
import type {
  SpireWeeklyClaim,
  SpireWeeklyReceipt,
} from "../../../packages/shared/src/spire-weekly.js";
import type { SpireRoom } from "./spire.js";

/** What saving needs from the server. */
export interface WeeklySaver {
  /** Each fighter's account in this room. */
  accountOf: (fighterId: string) => string | undefined;
  /** Stores a floor and answers for each account; missing without storage. */
  record?: (receipt: SpireWeeklyReceipt) => Promise<SpireWeeklyClaim[]>;
  /** A floor is won: a party's own win counts it as any Spire floor's. */
  won: (floor: SpireSetReceipt) => void;
  /** The room's state changed: send it, and refresh these accounts. */
  saved: (accountIds: string[]) => void;
  failed: (details: Record<string, unknown>) => void;
}
/** How long (ms) before a failed save is tried once more (paying twice is impossible). */
const RETRY_MS = 3000;

/** Save every floor waiting in the room. */
export function saveWeeklyFloors(arena: SpireRoom, saver: WeeklySaver) {
  for (const floor of arena.spire.pendingSet.splice(0)) {
    saver.won(floor);
    void saveFloor(arena, floor, saver);
  }
}

async function saveFloor(
  arena: SpireRoom,
  floor: SpireSetReceipt,
  saver: WeeklySaver,
) {
  const { setId: week, floor: _, players: raiders, ...rest } = floor;
  // The run's own list: a new challenge in this room starts another.
  const save = arena.spire.state.set?.saves?.find(
    (s) => s.place === floor.place && s.status === "saving",
  );
  const fighterOf = new Map<string, string>();
  const players: SpireWeeklyReceipt["players"] = [];
  for (const { id, character } of raiders) {
    const accountId = saver.accountOf(id);
    if (!accountId) continue;
    fighterOf.set(accountId, id);
    players.push({ accountId, character });
  }
  try {
    const { record } = saver;
    if (!record || !players.length)
      throw new Error("The weekly challenge needs server storage.");
    const receipt = { ...rest, week, players };
    const claims = await record(receipt).catch(async () => {
      await new Promise((again) => setTimeout(again, RETRY_MS));
      return record(receipt);
    });
    if (save) {
      save.status = "saved";
      // No account id is ever sent to the players.
      save.claims = claims.flatMap(({ accountId, ...claim }) => {
        const playerId = fighterOf.get(accountId);
        return playerId ? [{ playerId, ...claim }] : [];
      });
    }
    saver.saved(players.map((p) => p.accountId));
  } catch (error) {
    if (save) save.status = "unavailable";
    saver.failed({
      run: floor.runId,
      week,
      place: floor.place,
      error: error instanceof Error ? error.message : String(error),
    });
    saver.saved([]);
  }
}
