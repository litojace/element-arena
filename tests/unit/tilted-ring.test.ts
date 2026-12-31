import { describe, expect, it } from "vitest";
import { proportioned } from "../../apps/client/src/art/creature-scale";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import { outlineSpan } from "../../apps/client/src/skins/head-fit";
import {
  MIDDLE,
  ringEdges,
} from "../../apps/client/src/skins/tailored/props/tilted-ring";

/** A turban as Duskveil wears it. */
const RING = {
  head: "duskveil",
  brow: 64,
  nape: 74.6,
  tall: 18,
  thick: 2.2,
} as const;
const EDGES = [0, 1];

describe("a band worn round the head as one ring", () => {
  const front = ringEdges(RING, "down"),
    side = ringEdges(RING, "left"),
    back = ringEdges(RING, "up");

  it("stands at one height wherever two views show the same place", () => {
    for (const t of EDGES) {
      // Over the brow: the middle from the front, the front end in profile.
      expect(front(t)[MIDDLE]![1]).toBeCloseTo(side(t)[0]![1], 5);
      // At the nape: the middle from behind, the back end in profile.
      expect(back(t)[MIDDLE]![1]).toBeCloseTo(side(t).at(-1)![1], 5);
      // At the sides: the ends from the front and from behind.
      expect(front(t)[0]![1]).toBeCloseTo(back(t)[0]![1], 5);
      expect(front(t).at(-1)![1]).toBeCloseTo(back(t).at(-1)![1], 5);
    }
  });

  it("is higher over the brow than at the nape", () => {
    for (const t of EDGES)
      expect(front(t)[MIDDLE]![1]).toBeLessThan(back(t)[MIDDLE]![1]);
  });

  it("ends on the head's own edge, no corner outside it", () => {
    for (const [dir, line] of [
      ["down", front],
      ["left", side],
      ["up", back],
    ] as const)
      for (const t of EDGES) {
        const points = line(t).map(([x, y]) => proportioned("head", x, y));
        for (const [end, edge] of [
          [points[0]!, 0],
          [points.at(-1)!, 1],
        ] as const) {
          const [x, y] = end,
            head = outlineSpan(REDESIGN_HEAD_SHAPE.duskveil[dir], y!)[edge],
            outside = edge ? x! - head : head - x!;
          expect(outside, `${dir} ${t} ${edge}`).toBeLessThan(0);
          expect(outside, `${dir} ${t} ${edge}`).toBeGreaterThan(-3);
        }
      }
  });
});
