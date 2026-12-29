/** A still's cast, some of them changed for a moment of its clip. */
import type { Actor } from "../cast/roof-actors";

type Changes = Partial<Record<Actor["id"], Partial<Actor>>>;
/** What a change says of its own goes over the still; what both `act` is done
 *  one after the other; a mouth that moves takes the still's place. */
export const changed = (who: readonly Actor[], by: Changes): Actor[] =>
  who.map((it) => {
    const its = by[it.id];
    if (!its) return it;
    return {
      ...it,
      ...("mouth" in its ? { says: undefined } : {}),
      ...its,
      act(s) {
        it.act?.(s);
        its.act?.(s);
      },
    };
  });
