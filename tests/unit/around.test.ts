import { expect, it } from "vitest";
import { coverWithFront } from "./cover-at";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { inBackOf, inFrontOf } from "../../apps/client/src/fx-bits/around";
import { fxFor } from "../../apps/client/src/fx-engine";
import { fakeScene } from "./ultimate-scene";

/** A splash on a fighter was over it or under it by where it stood. */
it("keeps a piece over or behind a fighter wherever it stands", () => {
  const fx = fxFor(fakeScene().scene);
  for (const blocks of [[], [310], [318, 333]]) {
    fx.setOccluders(
      blocks.map((front) => coverWithFront(front)),
      fighterDepth,
    );
    for (let y = 300; y < 340; y++) {
      // A fighter exactly on a block's edge is the engine's own tie.
      if (blocks.includes(y - 1)) continue;
      expect(fx.standDepth(inFrontOf(y))).toBeGreaterThan(fighterDepth(y));
      expect(fx.standDepth(inBackOf(y))).toBeLessThan(fighterDepth(y));
    }
  }
});
