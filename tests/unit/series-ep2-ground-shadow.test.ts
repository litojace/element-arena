/** Shadows on the ground lie under the soles, whatever the camera's height, and
 *  end only where the bench really hides them. */
import { describe, expect, it } from "vitest";
import { BENCH, onBench } from "../../scripts/series/episodes/ep2/kitchen-map";
import { onTheFloor } from "../../scripts/series/episodes/ep2/kitchen/ground-under";
import {
  lands,
  type Lens,
} from "../../scripts/series/episodes/ep2/kitchen/lens";
import { hiddenFloor } from "../../scripts/series/episodes/ep2/kitchen/shadow-edges";
import {
  seenBefore,
  shadowComes,
  SOLES,
} from "../../scripts/series/episodes/ep2/kitchen/under-the-soles";

const seenFrom = (y: number, up: number): Lens => ({
    ...{ eye: { x: 0, y, up }, looks: "wall", focal: 4000 },
    middle: { x: 0, y: 0 },
  }),
  CAMERA_A = seenFrom(11, 1.9),
  DEEP = 38;

describe("a shadow under who stands", () => {
  it("stays where it is for camera A", () => {
    expect(shadowComes(CAMERA_A, onBench(0), DEEP)).toBe(0);
  });
  it.each([0.85, 0.5, 0.4])("shows under the soles from %f high", (up) => {
    for (const at of [onBench(0), { x: 0, y: 2.2, up: 0 }]) {
      const lens = seenFrom(8, up),
        by = shadowComes(lens, at, DEEP),
        ends = lands(lens, { ...at, y: at.y + by + seenBefore(DEEP) }),
        soles = lands(lens, { ...at, up: at.up - SOLES });
      expect(ends.y).toBeGreaterThan(soles.y);
    }
  });
  it("shows under them from camera A's height too, near by", () => {
    const near = { ...CAMERA_A, focal: 6400 },
      by = shadowComes(near, onBench(0), DEEP),
      reach = onBench(0, BENCH.lane + by + seenBefore(DEEP));
    expect(lands(near, reach).y).toBeGreaterThan(
      lands(near, { ...onBench(0), up: BENCH.tall - SOLES }).y + 5,
    );
  });
  it("comes less for one who is drawn higher", () => {
    const low = seenFrom(8, 0.85);
    expect(shadowComes(low, onBench(0), DEEP, 0.02)).toBeLessThan(
      shadowComes(low, onBench(0), DEEP),
    );
  });
});

describe("the floor that the bench hides", () => {
  it("ends along its slab as the camera sees it, not straight under its edge", () => {
    // (Down along the bench, from our side of it: shot 37.)
    const eye = { x: 4.25, y: 6.05, up: 3 },
      hidden = hiddenFloor({
        ...{ eye, looks: "oven", focal: 3200 },
        middle: { x: 0, y: 0 },
      }),
      nearest = Math.max(...hidden.map(({ y }) => y));
    // (The slab's lower edge, thrown on the floor from the eye.)
    const foot = BENCH.tall - BENCH.slab;
    expect(nearest).toBeCloseTo(
      eye.y + ((BENCH.front - eye.y) * eye.up) / (eye.up - foot),
      6,
    );
    expect(nearest).toBeLessThan(BENCH.front);
  });
  it("has nothing of what lies lengthwise near the edge and wholly over the bench", () => {
    // (Cindrake's falling spoon in 45: long along the front, not toward us.)
    const at = onBench(0, BENCH.front - 0.15),
      [long, thin] = [0.3, 0.1];
    expect(onTheFloor(at, [-long, long], [-thin, thin])).toBe(0);
    expect(onTheFloor(at, [-long, long])).toBeGreaterThan(0);
  });
  it("gets a thing's shadow by small steps as the thing passes the edge", () => {
    const at = (y: number) =>
      onTheFloor({ x: 0, y, up: BENCH.tall + 0.4 }, [-0.4, 0.4]);
    expect(at(BENCH.front - 0.4)).toBeCloseTo(0);
    expect(at(BENCH.front)).toBeCloseTo(0.5);
    expect(at(BENCH.front + 0.4)).toBeCloseTo(1);
  });
});
