// Lumiwick at a raid's end: folded down on itself, looking up at the one
// strand of hair it has left, its comb beside it. (0, 0) is where its fallen
// paper lies.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintCrumple } from "../../../apps/client/src/boss-redesign/lumiwick-hairdo/crumple";
import { paintLastHair } from "../../../apps/client/src/boss-redesign/lumiwick-hairdo/hair";
import { SIZE } from "../../../apps/client/src/boss-redesign/lumiwick-hairdo/shape";
import { put } from "./put";

/** The comb lies to its right: moved over, all of it is in the picture. */
const MIDDLE = { x: -18, y: 0 };
/** The strand's root, in the middle of its burnt top. */
const STRAND = { x: -4, y: -76 };

/** `_palette`: the old lantern's, from resting.ts; it has its own. */
export function paintPeekingLantern(ctx: Ctx, _palette?: unknown) {
  put(ctx, MIDDLE, 0, SIZE, () => {
    paintCrumple(ctx);
    // In front of its burnt rim, so its tip is seen curling over.
    put(ctx, STRAND, -0.1, 0.8, () => paintLastHair(ctx, 0));
  });
}
