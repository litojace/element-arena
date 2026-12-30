import { describe, expect, it } from "vitest";
import { pictureJumps, type Squares } from "../../scripts/series/seam-pictures";

const WIDE = 10;
/** A gray picture of 100 squares, with some of them of another gray. */
const picture = (others: Record<number, number> = {}): Squares =>
  Uint8Array.from({ length: 300 }, (_, i) => others[Math.floor(i / 3)] ?? 100);
const still = [picture(), picture(), picture()];

describe("the pictures on both sides of a change of shots", () => {
  it("lets a picture that goes on", () => {
    expect(pictureJumps([...still, ...still], WIDE)).toEqual([]);
  });
  it("sees a prop that is elsewhere at once, as one jump", () => {
    const after = picture({ 44: 160, 45: 170, 55: 160 }),
      jumps = pictureJumps([...still, after, after, after], WIDE)!;
    expect(jumps).toHaveLength(1);
    expect(jumps[0]).toMatchObject({ squares: 3, much: 70 });
  });
  it("lets what moves as much before and after it", () => {
    const moves = [0, 40, 80, 120, 160, 200].map((it) => picture({ 44: it }));
    expect(pictureJumps(moves, WIDE)).toEqual([]);
  });
  it("tells a cut from a jump", () => {
    const other = Uint8Array.from({ length: 300 }, () => 10);
    expect(pictureJumps([...still, other, other, other], WIDE)).toBeUndefined();
  });
});
