// Crabalot as its poster lays it out (scripts/boss-posters/page/hold-tidelotl.ts).
import { expect, it } from "vitest";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
} from "../../apps/client/src/boss-tidelotl";
import { TIDELOTL_CASTLE } from "../../apps/client/src/boss-redesign/tidelotl-castle/design-castle";
import {
  FACED,
  LEGS,
  LEG_NAMES,
  SIDES,
  footOf,
  onSide,
  standsLower,
} from "../../apps/client/src/boss-redesign/tidelotl-castle/shape";
import { holdTidelotl } from "../../scripts/boss-posters/page/hold-tidelotl";
import { AT_REST } from "../../scripts/boss-redesign/page/tidelotl-moves";

/** How far down the poster looks on its feet (poses.ts), and its turn there. */
const DOWN = 3,
  TURNED = 1;

it("stands on four whole legs on its poster, its feet on one level floor", () => {
  const { build } = holdTidelotl(TIDELOTL_CASTLE, DOWN),
    cue: LotlCue = { ...AT_REST, clock: 1, lavish: true },
    pose = tidelotlPose(cue);
  build.temper!.settle(pose, cue);
  const { placements } = tidelotlPlacements(
    pose,
    TURNED,
    1,
    true,
    false,
    "raid",
    build,
  );
  for (const name of LEG_NAMES)
    for (const side of SIDES) {
      const leg = placements.find((p) => p.key === `${name}${side}`);
      expect(leg, `${name}${side} shows`).toBeDefined();
      // Longer to stand tall, never stretched or squashed out of shape.
      const long = Math.abs(leg!.sy / leg!.sx),
        most = 1 + 20 / LEGS[name].hip.y;
      expect(long, `${name}${side}`).toBeGreaterThan(1);
      expect(long, `${name}${side}`).toBeLessThan(most);
      expect(
        Math.abs(standsLower(FACED[TURNED], onSide(footOf(name), side))),
        `${name}${side}`,
      ).toBe(0);
    }
});
