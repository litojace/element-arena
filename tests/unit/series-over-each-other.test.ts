import { describe, expect, it } from "vitest";
import {
  overlapsOf,
  SMALL,
  swapsBetween,
  type Layer,
} from "../../scripts/series/engine/over-each-other";

/** Paint on the small picture from one row to another, 20 spots wide. */
function rows(from: number, to: number, much = 200) {
  const mask = new Uint8Array(SMALL.width * SMALL.height);
  for (let y = from; y < to; y++)
    mask.fill(much, y * SMALL.width + 100, y * SMALL.width + 120);
  return mask;
}
const box: Layer = { name: "the box", mask: rows(100, 140) },
  shade: Layer = { name: "a shade", shade: true, mask: rows(130, 150, 60) },
  who: Layer = { name: "voltkit", mask: rows(80, 135) };

describe("what lies over what in one picture", () => {
  it("finds a shade that was painted over a box, and where", () => {
    expect(overlapsOf([box, shade]).onThings).toEqual([
      {
        ...{ shade: "a shade", on: "the box", pixels: 20 * 10 * 16 },
        ...{ x: 438, y: 538 },
      },
    ]);
  });
  it("lets the box stand on a shade that was there before it", () => {
    expect(overlapsOf([shade, box]).onThings).toEqual([]);
  });
  it("leaves alone what somebody hides, and what a shade is meant for", () => {
    const front: Layer = { name: "pyranda", mask: rows(90, 160) };
    expect(overlapsOf([box, shade, front]).onThings).toEqual([]);
    expect(
      overlapsOf([box, { ...shade, fallsOn: "the box" }]).onThings,
    ).toEqual([]);
  });
  it("finds who was behind the box and comes before it", () => {
    const behind = overlapsOf([who, box]).pairs,
      before = overlapsOf([box, who]).pairs;
    expect(swapsBetween(behind, before)).toEqual([
      { behind: "the box", before: "voltkit", pixels: 20 * 35 * 16 },
    ]);
    expect(swapsBetween(behind, behind)).toEqual([]);
  });
  it("lets a paw lie on the box its owner is behind", () => {
    const paw: Layer = { name: "voltkit", mask: rows(100, 106) },
      alone = overlapsOf([who, box]).pairs,
      withPaw = overlapsOf([who, box, paw]).pairs;
    expect(swapsBetween(alone, withPaw)).toEqual([]);
  });
});
