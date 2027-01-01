/** What is inside the oven shows through its mouth alone, never beside the
 *  oven (shot 37: its bricks stood in the room to the left of it). */
import { describe, expect, it } from "vitest";
import { OVEN } from "../../scripts/series/episodes/ep2/kitchen-map";
import type { Lens } from "../../scripts/series/episodes/ep2/kitchen/lens";
import { seen } from "../../scripts/series/episodes/ep2/kitchen/lens";
import { roundInPicture } from "../../scripts/series/episodes/ep2/kitchen/round-in-picture";
import { FRAME } from "../../scripts/series/engine/camera";

const { face, mouth, front, tall } = OVEN;
/** Close by the oven's near side, looking at its face aslant. */
const ASLANT: Lens = {
  eye: { x: face + 3, y: mouth.front + 1.5, up: 1 },
  looks: "oven",
  focal: 1500,
  middle: { x: 540, y: 960 },
};
const edge = (up: number) => [
  { x: face, y: mouth.back, up },
  { x: face, y: mouth.front, up },
];
const MOUTH = [...edge(0.5), ...edge(0.5 + mouth.tall)];

describe("the box of the picture round the oven's mouth", () => {
  it("holds all of the mouth and ends within the oven's face", () => {
    const box = roundInPicture(ASLANT, MOUTH)!;
    const inPicture = (y: number, up: number) => {
      const p = seen(ASLANT, { x: face, y, up });
      return { x: p.x / p.far, y: FRAME.height - p.y / p.far };
    };
    for (const { y, up } of MOUTH) {
      const p = inPicture(y, up);
      expect(p.x).toBeGreaterThanOrEqual(box.x);
      expect(p.x).toBeLessThanOrEqual(box.x + box.wide);
      expect(p.y).toBeGreaterThanOrEqual(box.y);
      expect(p.y).toBeLessThanOrEqual(box.y + box.tall);
    }
    expect(box.x).toBeGreaterThan(inPicture(front, tall).x);
  });
  it("is none when some of it is behind the lens", () => {
    const behind = { x: ASLANT.eye.x + 1, y: 0, up: 1 };
    expect(roundInPicture(ASLANT, [...MOUTH, behind])).toBeUndefined();
  });
});
