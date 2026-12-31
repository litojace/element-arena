import { describe, expect, it, vi } from "vitest";
import { RIMS } from "../../scripts/series/episodes/ep3/props/back-piece";

vi.mock("phaser", () => ({ default: {} }));

type Point = readonly [x: number, y: number];
/** The points of a line of Q and C, piece by piece: each from its start. */
function piecesOf(line: string): Point[][] {
  let from: Point | undefined;
  return line.split(/(?=[MQC])/).flatMap((piece) => {
    const it = piece.slice(1).trim().split(/\s+/).map(Number),
      points = it.flatMap((x, i) => (i % 2 ? [] : [[x, it[i + 1]] as const])),
      whole = from ? [from, ...points] : undefined;
    from = points.at(-1);
    return whole ? [whole] : [];
  });
}
/** How far it turns, in degrees, from a to b to c. */
const turns = (a: Point, b: Point, c: Point) => {
  const by =
    Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
  return Math.abs((Math.atan2(Math.sin(by), Math.cos(by)) * 180) / Math.PI);
};

describe("episode 3: the moss over Mossloth's coat", () => {
  const pieces = piecesOf(RIMS.mossloth!.line);
  it("goes round without a corner, from under its chin down", () => {
    const [, ...below] = pieces;
    for (const [i, piece] of below.slice(1).entries())
      expect(turns(below[i].at(-2)!, piece[0], piece[1])).toBeLessThan(50);
  });
  it("ends in the notch of its own lower edge, coming up to it", () => {
    const [before, end] = pieces.at(-1)!.slice(-2);
    expect(end).toEqual([133.8, 158]);
    expect(end[1]).toBeLessThan(before[1]);
  });
});
