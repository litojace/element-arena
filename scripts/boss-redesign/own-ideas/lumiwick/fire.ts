// Fire with a body: locks of flame that sweep and curl like hair, white hot
// where they are thick and at the root, red where they thin out.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import { tones } from "../../../../apps/client/src/boss-redesign/kit/solid";
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import { curve, flow, tube, type Field } from "../../inkpurr-ideas/field";
import { added } from "../shared/light";
import { paintPart } from "../shared/paint";

export type Lock = [x: number, y: number, z: number, r: number][];
const HEAT = tones([
  "#b81c0c",
  "#e2430f",
  "#ff7a1a",
  "#ffae2e",
  "#ffdc5c",
  "#fff6bd",
]);
const LINE = "#6a1408";

export function paintFire(ctx: Ctx, locks: Lock[]) {
  const tubes = locks.map((lock) =>
      tube(
        curve(
          lock.map(([x, y, z, r]) => ({ ...vec(x, y, z), r })),
          30,
        ),
      ),
    ),
    mass: Field = flow(tubes.map((t): [Field, number] => [t.field, 9]));
  paintPart(
    ctx,
    mass,
    ({ p, seen }) => {
      let best = 1e9,
        on = tubes[0];
      for (const t of tubes) {
        const d = t.field(p.x, p.y, p.z);
        if (d < best) [best, on] = [d, t];
      }
      const place = on.place(p),
        way = clamp(place.way),
        across = place.across,
        // Tongues of brighter fire run along each lock and thin with it.
        strand = Math.sin(across * 5.2 + Math.sin(way * 5) * 0.8 + 0.6),
        c = HEAT(
          0.2 +
            0.72 * clamp(seen.z) ** 0.9 -
            0.34 * way ** 1.4 +
            0.1 * strand +
            0.1 * (1 - smooth(0, 0.35, way)),
        );
      return added(
        c,
        [255, 250, 214],
        smooth(0.72, 0.98, strand) * 0.4 * clamp(seen.z) * (1 - way),
      );
    },
    { line: LINE, feel: 1.4 },
  );
}
