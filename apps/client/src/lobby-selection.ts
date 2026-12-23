import {
  CHARACTERS,
  type CharacterId,
  type Fighter,
  type Snapshot,
} from "@arena/shared";
import { picksHidden } from "../../../packages/shared/src/pick-rules";

/**
 * The fighter a snapshot says is yours on show. In a PvP lobby a pick that
 * is not locked in is the one being looked at (`browse`): the server's
 * `character` is then only its default (Voltkit) or an earlier lock, and
 * taking it put players who pressed Ready at once on Voltkit, not the
 * fighter they came with from the Lobby (owner, 1 Dec 2026). Before the
 * server has the room's first `browse`, the local choice stands.
 */
export function shownPick(
  room: Pick<Snapshot, "mode" | "phase" | "practice">,
  me: Pick<Fighter, "character" | "browse" | "locked">,
  local: CharacterId,
): CharacterId {
  if (!picksHidden(room) || me.locked) return me.character;
  return me.browse ?? local;
}

/** The fighter one step along the Lobby's arrows from `id` (the roster's order, wrapping round). */
export function rosterStep(id: CharacterId, direction: -1 | 1): CharacterId {
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  return ids[(ids.indexOf(id) + direction + ids.length) % ids.length];
}

/** Keep the latest local choice visible until an authoritative snapshot agrees. */
export class LobbySelection {
  private pending?: { character: CharacterId; revision: number };
  private revision = 0;

  choose(character: CharacterId) {
    const revision = ++this.revision;
    this.pending = { character, revision };
    return revision;
  }

  reconcile(character: CharacterId, inLobby: boolean): CharacterId {
    if (!inLobby || this.pending?.character === character)
      this.pending = undefined;
    return this.pending?.character ?? character;
  }

  reject(revision: number) {
    if (this.pending?.revision !== revision) return false;
    this.pending = undefined;
    return true;
  }

  reset() {
    this.pending = undefined;
  }
}
