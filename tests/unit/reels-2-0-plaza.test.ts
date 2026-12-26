import { describe, expect, it } from "vitest";
import {
  lookNext,
  type Place,
} from "../../scripts/instagram/reels-2-0/plaza-scene";
import { PLAZA_REEL } from "../../scripts/instagram/reels-2-0/plaza-reel";
import { PLAZA_SCENES } from "../../scripts/instagram/reels-2-0/plaza-scenes";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";

describe("the Plaza's camera", () => {
  const runners = [
    { x: 100, y: 200 },
    { x: 300, y: 400 },
  ];
  const look = { follow: [0, 30], watchedFrom: [0, 0] } satisfies {
    follow: Place;
    watchedFrom: Place;
  };

  it("stands still over a place", () => {
    expect(lookNext({ over: [5, 6] }, runners, [90, 90])).toEqual([5, 6]);
  });

  it("opens right on the people it follows, then keeps a little behind", () => {
    expect(lookNext(look, runners, null)).toEqual([200, 330]);
    const [x, y] = lookNext(look, runners, [100, 330]);
    expect(x).toBeGreaterThan(100);
    expect(x).toBeLessThan(200);
    expect(y).toBeCloseTo(330);
  });
});

describe("Reel 4", () => {
  it("shows no shot longer than it is filmed", () => {
    for (const { film, from, seconds } of PLAZA_REEL.shots)
      expect(from + seconds, film).toBeLessThanOrEqual(
        PLAZA_SCENES[film].seconds,
      );
  });

  it("cuts on whole frames, 10 to 18 s in all", () => {
    const { shots, end } = PLAZA_REEL;
    for (const { film, seconds } of shots)
      expect((seconds * FPS) % 1, film).toBeCloseTo(0);
    const total = shots.reduce((sum, s) => sum + s.seconds, end.seconds);
    expect(total).toBeGreaterThan(10);
    expect(total).toBeLessThan(18);
  });
});
