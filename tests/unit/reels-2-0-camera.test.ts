import { expect, it } from "vitest";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { FPS, PART } from "../../scripts/instagram/reels-2-0/plan";

const WARM = 40;
const camera = {
  widest: 800,
  closest: 700,
  path: [
    [0, 100, 500, 800],
    [1, 100, 500, 800],
    [2, 200, 600, 700],
  ] as [number, number, number, number][],
};
const shots = track(
  { camera, warm: WARM },
  Array.from({ length: WARM + 3 * FPS }, () => []),
);
const at = (seconds: number) => shots[WARM + Math.round(seconds * FPS)];

it("goes through its places at their seconds, counted from the film", () => {
  expect(shots[0]).toEqual({ x: 100, y: 500, z: 1 });
  expect(at(0.5).x).toBeCloseTo(100);
  expect(at(1.5).x).toBeCloseTo(150);
  expect(at(2.5).x).toBeCloseTo(200);
  expect(at(2.5).z).toBeCloseTo(800 / 700);
});

it("sets off and stops softly", () => {
  const speed = shots.slice(1).map((shot, i) => shot.x - shots[i].x);
  const jolts = speed.slice(1).map((v, i) => Math.abs(v - speed[i]));
  // A bare corner would take up its whole speed in one frame.
  expect(Math.max(...jolts)).toBeLessThan((100 / FPS) * 0.2);
});

it("leaves the first it keeps room to swing, where a stretch asks for it", () => {
  // Her opponent stands to her left: her own side is the picture's edge.
  const me = { id: "me", x: 1000, y: 500, alive: true },
    other = { id: "p3", x: 850, y: 450, alive: true };
  const room = (reach?: number) => {
    const camera = {
      closest: 540,
      widest: 720,
      keeps: [{ from: 0, who: ["me", "p3"] as [string, string], reach }],
    };
    const still = track(
      { camera, warm: 0 },
      Array.from({ length: 3 * FPS }, () => [me, other]),
    )[FPS];
    const wide = ((720 / still.z) * PART.width) / PART.height;
    return (1 - inPicture(me, still, camera).x) * wide;
  };
  expect(room()).toBeLessThan(100);
  expect(room(135)).toBeGreaterThanOrEqual(135);
});
