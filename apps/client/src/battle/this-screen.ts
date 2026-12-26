import { myId, state } from "../app/app-state";
import { isTeams, teamOf } from "../room/teams";
import type { Viewer } from "./stealth";

/** Who is looking at this screen: you, and your side in 2v2 or a raid. */
export function thisScreen(): Viewer {
  const me = state?.players.find((p) => p.id === myId),
    side = me ? teamOf(me) : 0;
  return {
    id: myId,
    allied: (p) =>
      (isTeams() || !!state?.raid) && !p.echo && teamOf(p) === side,
  };
}
