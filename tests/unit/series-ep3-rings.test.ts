import { describe, expect, it, vi } from "vitest";
import {
  AIR_CONDITIONERS,
  OPEN_FLOOR,
  TANK,
} from "../../scripts/series/episodes/ep3/roof-map";
import { openToRain } from "../../scripts/series/episodes/ep3/roof/rain";
import { ringsIn } from "../../scripts/series/episodes/ep3/clips/rings-in";

vi.mock("phaser", () => ({ default: {} }));

const pixels = (...all: [number, number][]) =>
  new Uint8ClampedArray(
    all.flatMap(([gray, solid]) => [gray, gray, gray, solid]),
  );

describe("episode 3: the rain's rings belong to the floor", () => {
  const without = pixels([50, 255], [50, 255], [50, 255]),
    somebody = pixels([50, 0], [50, 0], [50, 255]);
  it("takes one on the open floor for right", () => {
    const whole = pixels([90, 255], [50, 255], [50, 255]);
    expect(ringsIn(whole, without, somebody)).toEqual({ over: 0, onFloor: 1 });
  });
  it("tells one that lies over somebody", () => {
    const whole = pixels([90, 255], [50, 255], [90, 255]);
    expect(ringsIn(whole, without, somebody)).toEqual({ over: 1, onFloor: 1 });
  });
  it("lets no drop land where a thing stands", () => {
    const { x0, x1, back, front } = AIR_CONDITIONERS.left;
    expect(openToRain({ x: (x0 + x1) / 2, y: (back + front) / 2 })).toBe(false);
    expect(openToRain(TANK)).toBe(false);
    expect(openToRain({ x: 0, y: OPEN_FLOOR.front })).toBe(true);
  });
});
