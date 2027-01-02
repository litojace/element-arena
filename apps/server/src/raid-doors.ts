/**
 * The raid doors on the game server (the rule: packages/shared/src/raid-doors.ts).
 * What a player has open is read from storage, never from their app.
 */
import type { Socket } from "socket.io";
import type { Account } from "../../../packages/shared/src/accounts.js";
import {
  RAID_DOORS_VERSION,
  raidOpen,
} from "../../../packages/shared/src/raid-doors.js";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster.js";
import type { AccountProvider } from "./accounts.js";

type Doors = Pick<
  AccountProvider,
  "raidDoorFacts" | "keepRaids" | "raidDoorsKnown"
>;
const accountOf = (socket: Socket) =>
  (socket.data.account as Account | undefined)?.id;
/** An app older than the two doors, which goes on by the rule before them. */
const isOldApp = (socket: Socket) =>
  !(Number(socket.data.doors) >= RAID_DOORS_VERSION);

const failed = (what: string, error: unknown) =>
  console.error(`raid doors: could not ${what}`, error);

/**
 * May whoever is on this connection start this boss's raid? Opening is
 * pacing, so a storage that can't answer never keeps anyone from playing.
 */
export async function mayStartRaid(
  accounts: Doors,
  socket: Socket,
  boss: RaidBossId,
): Promise<boolean> {
  const id = accountOf(socket);
  if (!id || isOldApp(socket) || !accounts.raidDoorFacts) return true;
  try {
    return raidOpen(boss, await accounts.raidDoorFacts(id));
  } catch (error) {
    failed(`read what is open (${boss})`, error);
    return true;
  }
}

/**
 * As a player comes, what they had open by the rule before the two doors is
 * brought up to date, so the day they update nothing closes. An older app
 * goes on by that rule: what it has open is kept as they come and as they go.
 * An app that knows the doors settles the record for good.
 */
export function recordOldRaids(accounts: Doors, socket: Socket) {
  const id = accountOf(socket);
  if (!id) return;
  const save = (what: string, write?: (id: string) => Promise<void>) =>
    void write?.(id).catch((error: unknown) => failed(what, error));
  if (!isOldApp(socket))
    return save("settle the bosses kept", accounts.raidDoorsKnown);
  const keep = () => save("keep an old app's bosses", accounts.keepRaids);
  keep();
  socket.on("disconnect", keep);
}
