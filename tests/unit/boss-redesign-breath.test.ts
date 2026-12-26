import { describe, expect, it } from "vitest";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlPose,
} from "../../apps/client/src/boss-tidelotl";
import { BUILD } from "../../apps/client/src/boss-redesign/tidelotl/build";
import { MOUTHS } from "../../apps/client/src/boss-redesign/tidelotl/mouth";
import { onHead } from "../../apps/client/src/boss-redesign/tidelotl/place";
import { MOUTH } from "../../apps/client/src/boss-redesign/tidelotl/shape";
import { AT_REST } from "../../scripts/boss-redesign/page/tidelotl-moves";

const FACE = [0, 1, 2],
  BEHIND = [3, 4];

// 24 Dec 2026: the light of its breath gathered on its nostrils, and from
// behind on the back of its head. The effects start from `mouth`
// (tidelotl-attack-fx.ts).
describe("where Tidelotl's breath gathers and leaves", () => {
  it.each(FACE)("is between the lips of its round mouth: view %i", (view) => {
    const { line, gape } = MOUTHS.o,
      upper = onHead(view, 0, MOUTH.y(0) + line(0)),
      lower = onHead(view, 0, MOUTH.y(0) + line(0) - gape(0)),
      { x, y } = BUILD.mouth[view];
    expect(y).toBeGreaterThan(upper.y + 4);
    expect(y).toBeLessThan(lower.y - 4);
    expect(Math.abs(x - (upper.x + lower.x) / 2)).toBeLessThan(2);
  });

  it.each(BEHIND)("is past the head, never on its back: view %i", (view) => {
    const { x, y } = BUILD.mouth[view],
      lips = onHead(view, 0, MOUTH.y(0));
    expect(lips.facing).toBeLessThan(0);
    expect(Math.hypot(x, y)).toBeGreaterThan(70);
  });

  it("goes with the mouth as its cheeks puff and its head turns", () => {
    const seat = (facing: number, change: Partial<LotlPose>) => {
      const pose = { ...tidelotlPose(AT_REST), mouth: "o", ...change },
        { placements, mouth } = tidelotlPlacements(
          pose as LotlPose,
          facing,
          1,
          false,
          false,
          "raid",
          BUILD,
        ),
        image = placements.find((p) => p.key === "mouth")!,
        [dx, dy] = [mouth.x - image.x, mouth.y - image.y],
        [sin, cos] = [Math.sin(image.rot), Math.cos(image.rot)];
      return [
        (dx * cos + dy * sin) / image.sx,
        (dy * cos - dx * sin) / image.sy,
      ];
    };
    for (const facing of [0, 1, 2, 6, 7]) {
      const rest = seat(facing, {});
      for (const change of [
        { puff: 1.3, hdy: -6 },
        { sx: 1.18, sy: 0.8, brot: 0.2, hrot: -0.25 },
      ])
        seat(facing, change).forEach((at, i) =>
          expect(at).toBeCloseTo(rest[i], 6),
        );
    }
  });
});
