import { describe, expect, it } from "vitest";
import {
  farLegIn,
  legsBesideTail,
} from "../../scripts/series/episodes/ep3/cast/far-leg";

type Spot = "leg" | "tail" | "air";
const COLORS = {
  leg: [120, 40, 20, 255],
  tail: [220, 110, 60, 255],
  air: [0, 0, 0, 0],
} as const;
const picture = (...spots: Spot[]) =>
  new Uint8ClampedArray(spots.flatMap((it) => [...COLORS[it]]));

describe("episode 3: a tail grows between the hind legs", () => {
  const tail = picture("tail", "tail", "air");
  it("tells a far leg that lies over its tail", () => {
    const seen = farLegIn(picture("tail", "leg", "leg"), tail, tail);
    expect(seen).toEqual({ overTail: 1, shows: 1 });
  });
  it("takes one under it for right, whatever shows past it", () => {
    const seen = farLegIn(picture("tail", "tail", "leg"), tail, tail);
    expect(seen).toEqual({ overTail: 0, shows: 1 });
  });
  it("counts all whose tail a leg could cross", () => {
    expect(
      (["voltkit", "coilemur", "pyranda", "mossloth"] as const).filter(
        legsBesideTail,
      ),
    ).toEqual(["voltkit", "coilemur", "pyranda"]);
  });
});
