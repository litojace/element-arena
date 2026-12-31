/** Voltkit doesn't slow down for a root he doesn't see coming (episode 1). */
import { describe, expect, it } from "vitest";
import {
  ON_THE_ROAD,
  ROAD,
} from "../../scripts/series/episodes/ep1/on-the-road";
import {
  boxGoes,
  glidesTo,
  goesOver,
  shadeInFlight,
} from "../../scripts/series/episodes/ep1/the-trip";

const FRAME = 1 / 30,
  TALL = 228,
  TOE = 23;
const at = (t: number) =>
  t < ROAD.trip ? glidesTo(t) : goesOver(t, TALL, TOE).x;
const speed = (t: number) => (at(t) - at(t - FRAME)) / FRAME;
const frames = (from: number, to: number) =>
  Array.from(
    { length: Math.round((to - from) / FRAME) },
    (_, i) => from + (i + 1) * FRAME,
  );

describe("the trip", () => {
  it("never slows down before the toe stops", () => {
    for (const t of frames(ROAD.turns, ROAD.trip))
      expect(speed(t), `at ${t.toFixed(2)} s`).toBeGreaterThan(
        0.8 * ROAD.speed,
      );
  });
  it("goes on at once from there, and over the toe within 3 frames", () => {
    for (const t of frames(ROAD.trip, ROAD.flies))
      expect(speed(t), `at ${t.toFixed(2)} s`).toBeGreaterThan(
        0.8 * ROAD.speed,
      );
    expect(goesOver(ROAD.trip + 3 * FRAME, TALL, TOE).turn).toBeGreaterThan(
      0.15,
    );
  });
  it("takes the box's shade off the road bit by bit, not in one picture", () => {
    const last = frames(0, ROAD.seconds).findLast((t) => boxGoes(t))!;
    expect(shadeInFlight(last)).toBeLessThan(0.1);
    for (const t of frames(ROAD.trip, last))
      expect(
        Math.abs(shadeInFlight(t) - shadeInFlight(t - FRAME)),
      ).toBeLessThan(0.35);
  });
  it("is a surprise: the warning is over, and his eyes open after it", () => {
    const warning = ON_THE_ROAD.lines.find((line) => line.id === "root")!,
      opens = ON_THE_ROAD.faces.voltkit!.find((it) => it.mood === "surprised")!;
    expect(warning.until).toBeLessThan(ROAD.trip);
    expect(opens.from).toBeGreaterThanOrEqual(ROAD.trip);
  });
});
