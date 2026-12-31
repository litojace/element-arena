// The small stops between a trail's painted scenes
// (apps/client/src/story/world/trail/trail-way.ts): a comic added to a
// chapter finds its place on the road the picture already shows.
import { describe, expect, it } from "vitest";
import {
  END_ROOM,
  panReach,
  pointOn,
  roadYAt,
  trailLayout,
} from "../../apps/client/src/story/world/trail/trail-layout";
import {
  isPainted,
  splitBend,
  wayLayout,
} from "../../apps/client/src/story/world/trail/trail-way";

const comic = { kind: "comic" } as const;
const stage = { kind: "stage" } as const;

describe("the stops between a trail's scenes", () => {
  // Its opening, a stage, two comics, a stage, its Keeper, two comics.
  const stops = [comic, stage, comic, comic, stage, stage, comic, comic];
  const painted = trailLayout(4);
  const way = wayLayout(stops);

  it("gives a scene to the opening comic and the stages only", () => {
    expect(stops.map((_, i) => isPainted(stops, i))).toEqual([
      true,
      true,
      false,
      false,
      true,
      true,
      false,
      false,
    ]);
  });

  it("leaves every painted stop, and the painting's width, where they were", () => {
    expect(way.width).toBe(painted.width);
    expect(way.spots.filter((_, i) => isPainted(stops, i))).toEqual(
      painted.spots,
    );
  });

  it("sets the others on the painted road, in order, room between them", () => {
    way.spots.forEach(([x, y], i) => {
      expect(y, `stop ${i}`).toBeCloseTo(roadYAt(painted.bends, x), 2);
      if (i) expect(x - way.spots[i - 1][0], `stop ${i}`).toBeGreaterThan(0.18);
    });
    expect(way.spots.at(-1)![0]).toBeLessThan(way.width - 0.5);
  });

  it("ends each stretch at its stop, and starts the next there", () => {
    expect(way.bends).toHaveLength(stops.length + 1);
    way.spots.forEach((spot, i) => {
      expect(way.bends[i][3]).toEqual(spot);
      expect(way.bends[i + 1][0]).toEqual(spot);
    });
  });

  // The view centred on the last stop: with two small comics after the
  // Keeper, a desktop's end of the trail had the Keeper off its left edge.
  it("ends the pan with the Keeper and the comics after it in view", () => {
    for (const [height, seen, full] of [
      [449, 431, 667],
      // The Dynamic Island's inset, and the same phone with less height.
      [475, 557, 852],
      [411, 557, 852],
      [1189, 1076, 1440],
    ]) {
      const least = full - panReach(way, height, seen, full);
      const x = (i: number) => way.spots[i][0] * height + least;
      expect(way.keeper).toBe(5);
      expect(x(way.keeper), `Keeper at ${full}`).toBeGreaterThan(0.12 * height);
      expect(x(stops.length - 1), `last at ${full}`).toBeLessThan(
        seen - END_ROOM * height + 0.01,
      );
    }
  });

  it("is the plain layout for a chapter with no comic on the way", () => {
    expect(wayLayout([comic, stage, stage])).toEqual(trailLayout(3));
  });

  it("cuts a stretch without moving it", () => {
    const bend = painted.bends[1];
    const [before, after] = splitBend(bend, 0.4);
    for (const t of [0, 0.3, 0.7, 1]) {
      const a = pointOn(before, t),
        b = pointOn(bend, 0.4 * t);
      expect(a[0]).toBeCloseTo(b[0]);
      expect(a[1]).toBeCloseTo(b[1]);
      const c = pointOn(after, t),
        d = pointOn(bend, 0.4 + 0.6 * t);
      expect(c[0]).toBeCloseTo(d[0]);
      expect(c[1]).toBeCloseTo(d[1]);
    }
  });
});
