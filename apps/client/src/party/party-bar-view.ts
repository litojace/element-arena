import type { PartyState } from "../../../../packages/shared/src/accounts";
import type { PartyBarView } from "./party-bar";

/** Your party as its bar shows it (party-bar.ts), as themselves: each
 * member's avatar, yours from your account. `here`: on the Plaza's bar, who
 * is at the Plaza with you (a server from before doesn't say: nobody is
 * marked away then). */
export function partyBarView(
  party: PartyState,
  me: { id?: string; avatar: string | null },
  here?: "plaza",
): PartyBarView {
  const members = party?.members ?? [],
    told = here && members.some((m) => m.plaza);
  return {
    size: members.length,
    listed: !!party?.listing,
    faces: members.map((m) => ({
      name: m.name,
      avatar: m.id === me.id ? me.avatar : (m.avatar ?? null),
      leader: m.id === party!.leader,
      elsewhere: !!told && !m.plaza && m.id !== me.id,
    })),
  };
}
