import { describe, expect, it } from "vitest";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlPlacement,
  type LotlPose,
} from "../../apps/client/src/boss-tidelotl";
import { BUILD } from "../../apps/client/src/boss-redesign/tidelotl/build";
import { pearlLie } from "../../apps/client/src/boss-redesign/tidelotl/place";
import { AT_REST } from "../../scripts/boss-redesign/page/tidelotl-moves";

const [FRONT, THREE_QUARTER, SIDE] = [0, 1, 2];

describe("the shell under Tidelotl's pearl", () => {
  it("hangs straight down the brow from the front", () => {
    expect(pearlLie(FRONT).lean).toBeCloseTo(0);
    expect(pearlLie(FRONT).ball.x).toBeCloseTo(0);
  });
  it("turns with the head: it leans to the nose and narrows", () => {
    const [front, turned, side] = [FRONT, THREE_QUARTER, SIDE].map(pearlLie);
    expect(turned.lean).toBeGreaterThan(front.lean + 0.15);
    expect(side.lean).toBeGreaterThan(turned.lean + 0.15);
    expect(turned.wide).toBeLessThan(front.wide - 0.1);
    expect(side.wide).toBeLessThan(turned.wide - 0.1);
  });
  it("holds the pearl out past the brow from the side", () => {
    expect(pearlLie(SIDE).ball.x).toBeGreaterThan(3);
  });
});

describe("the pearl on Tidelotl's head", () => {
  /** Where an image's middle lies on the head's own picture, off the head's. */
  const onHead = (head: LotlPlacement, { x, y }: { x: number; y: number }) => {
    const [dx, dy] = [x - head.x, y - head.y],
      [sin, cos] = [Math.sin(head.rot), Math.cos(head.rot)];
    return [(dx * cos + dy * sin) / head.sx, (dy * cos - dx * sin) / head.sy];
  };
  const draw = (facing: number, change: Partial<LotlPose>) => {
    const pose = { ...tidelotlPose(AT_REST), ...change },
      drawn = tidelotlPlacements(pose, facing, 1, false, false, "raid", BUILD),
      of = (key: string) => drawn.placements.find((p) => p.key === key)!;
    return { head: of("head"), pearl: of("pearl"), core: drawn.pearl };
  };

  // 24 Dec 2026: it slid up to 3 px across the brow as its cheeks puffed, as
  // it was hurt and while it lay stranded, its weak point open.
  it.each([
    ["cheeks puffed", { puff: 1.3 }],
    ["squashed and turned", { sx: 1.18, sy: 0.8, brot: 0.2, hrot: -0.25 }],
  ])("stays where it sits: %s, its ring round it", (_, change) => {
    for (const facing of [0, 1, 2, 6, 7]) {
      const rest = draw(facing, {}),
        now = draw(facing, change),
        seat = onHead(rest.head, rest.pearl),
        ring = onHead(rest.head, rest.core);
      for (const i of [0, 1]) {
        expect(onHead(now.head, now.pearl)[i]).toBeCloseTo(seat[i], 6);
        expect(onHead(now.head, now.core)[i]).toBeCloseTo(ring[i], 6);
      }
    }
  });
});
