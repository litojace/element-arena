/** A chestnut thrown into its bag (scripts/series/engine/tossed-nut.ts). */
import { expect, it } from "vitest";
import { givesBy, tossedAt } from "../../scripts/series/engine/tossed-nut";
import { NINE } from "../../scripts/series/episodes/ep1/nine";

const PAW = { x: 0, y: 0 },
  TOP = { x: 30, y: 60 },
  INSIDE = 80;
const FRAMES = 12;
const flight = Array.from({ length: FRAMES + 1 }, (_, i) =>
  tossedAt({ flies: i / FRAMES, settles: 0 }, PAW, TOP, INSIDE),
);

it("leaves the paw where it lay, and lands on the heap the same way up", () => {
  expect(flight[0]).toEqual({ ...PAW, turn: 0 });
  expect(flight.at(-1)).toMatchObject(TOP);
  expect(Math.sin(flight.at(-1)!.turn)).toBeCloseTo(0);
});
it("goes up first, then down, with no jump between two frames", () => {
  const ys = flight.map((it) => it.y);
  expect(Math.min(...ys)).toBeLessThan(-4);
  const top = ys.indexOf(Math.min(...ys));
  ys.slice(1).forEach((y, i) => {
    if (i + 1 <= top) expect(y).toBeLessThan(ys[i]);
    else expect(y).toBeGreaterThan(ys[i]);
    expect(Math.abs(y - ys[i])).toBeLessThan(TOP.y / 3);
  });
});
it("is seen on the heap before it sinks in, and the bag comes to rest", () => {
  const settling = (settles: number) =>
    tossedAt({ flies: 1, settles }, PAW, TOP, INSIDE).y;
  expect(settling(0.1)).toBeLessThan((TOP.y + INSIDE) / 2);
  expect(settling(1)).toBe(INSIDE);
  expect(givesBy(0.2)).toBeGreaterThan(0.05);
  expect(givesBy(1)).toBeCloseTo(0);
});
it("is thrown and in the bag before its thrower sits down and answers", () => {
  expect(NINE.throws[1]).toBe(NINE.flies[0]);
  expect(NINE.flies[1]).toBe(NINE.settles[0]);
  expect(NINE.flies[1]).toBeLessThan(NINE.sits[0]);
  expect(NINE.sits[1]).toBeLessThan(NINE.pyrandas);
});
