import { describe, expect, it } from "vitest";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { eyesAt as lumiwickEyes } from "../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import { eyesAt as prismellEyes } from "../../apps/client/src/boss-redesign/prismell/eyes";
import { eyesAt as snoozakuEyes } from "../../apps/client/src/boss-redesign/snoozaku/eyes";
import { onHead as onTidelotl } from "../../apps/client/src/boss-redesign/tidelotl/place";
import { EYE } from "../../apps/client/src/boss-redesign/tidelotl/shape";

type Pt = { x: number; y: number };
const both = (at: (side: number) => Pt) => [at(1), at(-1)];
/** Each boss's two eyes on its head, by view: 0 the front, 1 the ¾. */
const EYES: Record<string, (view: number) => Pt[]> = {
  Cragmuff: (view) => CRAGMUFF_CROWNED.build.eyes[view],
  Tidelotl: (view) => both((side) => onTidelotl(view, EYE.x * side, EYE.y)),
  Snoozaku: snoozakuEyes,
  Prismell: prismellEyes,
  Lumiwick: lumiwickEyes,
};

describe("a redesigned boss's eyes", () => {
  it.each(Object.keys(EYES))("are level on %s, turned or not", (boss) => {
    for (const view of [0, 1]) {
      const [near, far] = EYES[boss](view);
      expect(Math.abs(near.y - far.y), `view ${view}`).toBeLessThan(1);
    }
  });
});
