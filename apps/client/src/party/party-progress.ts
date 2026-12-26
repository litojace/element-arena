/**
 * Where the account is with its wins beside friends (GET /api/party-wins),
 * for the Missions card. Unknown until loaded, and on a server without it:
 * then there is no card.
 */
import { z } from "zod";
import type { PartyProgress } from "../../../../packages/shared/src/party-wins";
import { serverDay } from "../ui/countdown";

const count = z.number().int().min(0);
const schema: z.ZodType<PartyProgress> = z.object({
  wonToday: z.boolean(),
  days: count,
  bosses: z.array(z.string()),
  floor: count,
  friends: count,
});

let known: { account: string; day: string; state: PartyProgress } | undefined;

/** The account's progress; a win from before midnight isn't today's. */
export function partyProgressOf(
  account: string | undefined,
): PartyProgress | null {
  if (!account || known?.account !== account) return null;
  return known.day === serverDay()
    ? known.state
    : { ...known.state, wonToday: false };
}

/** Ask the server; true when the answer is in. */
export async function loadPartyProgress(
  account: string | undefined,
  ask: () => Promise<unknown>,
) {
  if (!account) return false;
  const day = serverDay();
  try {
    known = { account, day, state: schema.parse(await ask()) };
    return true;
  } catch {
    // Offline, or before its migration: the card waits for the next open.
    return false;
  }
}
