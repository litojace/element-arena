import { myId, state } from "../app/app-state";
import { isTeams, teamOf } from "../room/teams";
import { hiddenFrom, type Viewer } from "./stealth";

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

/** Is this fighter in stealth, and not to be shown on this screen, now? */
export function hiddenHere(id: string) {
  const p = state?.players.find((q) => q.id === id);
  return !!p && hiddenFrom(thisScreen(), p);
}
