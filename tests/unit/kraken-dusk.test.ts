import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import {
  DUSK_IN,
  duskOver,
} from "../../apps/client/src/ultimate-fx/kraken-grasp";
import { drawnLayer } from "./drawn-layer";

/**
 * The dusk of Kraken Grasp's warning came to a hard straight side through its
 * caster, which looked like a cut across its body (23 Dec).
 */
describe("the dusk over the floor Kraken Grasp takes from", () => {
  const { range: r, arc } = CHARACTERS.shadopus.skills[ULT_SLOT],
    half = Math.acos(arc ?? 0),
    AT = { x: 300, y: 200 },
    FULL = 0.4;

  it.each([0, Math.PI / 2, -2.2])(
    "comes in from its sides, aimed %s",
    (angle) => {
      const { g, corners } = drawnLayer();
      duskOver(g, { ...AT, r, angle, half }, FULL);
      const drawn = corners();
      expect(drawn.length).toBeGreaterThan(12);
      let far = 0;
      for (const { x, y, alpha } of drawn) {
        const [dx, dy] = [x - AT.x, y - AT.y],
          // How far in front of the straight side through the caster it is.
          ahead = dx * Math.cos(angle) + dy * Math.sin(angle);
        expect(ahead).toBeGreaterThan(-0.01);
        expect(Math.hypot(dx, dy)).toBeLessThan(r + 0.01);
        expect(
          Math.abs(alpha - FULL * Math.min(1, ahead / DUSK_IN)),
        ).toBeLessThan(1.5 / 255);
        far = Math.max(far, ahead);
      }
      // All the way out to its true edge.
      expect(far).toBeGreaterThan(r - 0.5);
    },
  );
});
