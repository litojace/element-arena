import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CEILING,
  ceilingRect,
} from "../../apps/client/src/lobby-dens/ceilings/geometry";
import { DEN_BOUNDS } from "../../apps/client/src/lobby-dens/camera";
import beach from "../../apps/client/src/lobby-dens/dens/beach";
import cabin from "../../apps/client/src/lobby-dens/dens/cabin";
import dojo from "../../apps/client/src/lobby-dens/dens/dojo";
import space from "../../apps/client/src/lobby-dens/dens/space";
import { PAINTED_DIR } from "../../scripts/den-paint/inputs.mjs";

// The camera shows a den's ceiling with a party, and on a tall screen alone
// (owner, 26 Dec: "DEN thiếu chỗ gì thì vẽ thêm cho đủ"). docs/lobby-dens.md,
// "The ceilings".
const DRAWN = { beach, cabin, dojo, space };

describe("the dens' ceilings", () => {
  for (const [den, draw] of Object.entries(DRAWN) as [
    keyof typeof DRAWN,
    () => string,
  ][])
    it(`the ${den}'s covers all the camera can show above its wall`, () => {
      const r = ceilingRect(den);
      expect(r.x).toBe(DEN_BOUNDS.x0);
      expect(r.x + r.w).toBe(DEN_BOUNDS.x1);
      expect(r.y).toBe(DEN_BOUNDS.y0);
      expect(r.y + r.h).toBe(CEILING[den].foot);
      expect(CEILING[den].foot).toBeGreaterThanOrEqual(CEILING[den].top);
      const slot = `x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"`;
      expect(draw()).toContain(`data-paint="ceiling" ${slot}`);
      // And shipped with its picture in it.
      expect(readFileSync(`${PAINTED_DIR}${den}.ts`, "utf8")).toMatch(
        new RegExp(`data-paint="ceiling" href="\\{\\{\\d+\\}\\}" ${slot}`),
      );
    });
});
