import { describe, expect, it } from "vitest";
import {
  dawnLight,
  drawDawn,
} from "../../apps/client/src/boss-skills/inkpurr/dawn";

/*
 * The light over a beaten Inkpurr's puddle was a flat disc with a hard edge,
 * strongest at the end and never gone. It comes and goes, and is made of the
 * effects engine's soft lights only.
 */
type Light = { x: number; y: number; radius: number; alpha: number };
/** The lights drawn `age` seconds after the last blow. */
function lights(age: number, lavish = true) {
  const onFloor: Light[] = [],
    over: Light[] = [];
  let stands: number | null = null;
  drawDawn(
    {
      lavish,
      at: (y) => (stands = y) as never,
      glow: (x, y, radius, _color, alpha = 1, floor = false) =>
        void (floor ? onFloor : over).push({ x, y, radius, alpha }),
    },
    800,
    450,
    age,
  );
  return { onFloor, over, stands };
}
const AGES = Array.from({ length: 60 * 6 }, (_, i) => i / 60);

describe("dawn over a beaten Inkpurr", () => {
  it("comes out of nothing, goes back to nothing, and never jumps", () => {
    const strength = AGES.map((age) => dawnLight(age).strength);
    expect(strength[0]).toBe(0);
    expect(Math.max(...strength)).toBe(1);
    expect(strength.at(-1)).toBe(0);
    for (const [i, s] of strength.entries())
      expect(Math.abs(s - (strength[i - 1] ?? 0))).toBeLessThan(0.04);
  });

  it("is up before the results cover the court (2.4 s, style.css)", () => {
    expect(dawnLight(2.3).strength).toBe(1);
  });

  it("lifts off the puddle", () => {
    const heights = [1.2, 1.8, 2.4, 3].map((age) => lights(age).over[0].y);
    expect([...heights].sort((a, b) => b - a)).toEqual(heights);
    expect(heights[0] - heights[3]).toBeGreaterThan(30);
  });

  it("leaves the engine drawing on top, as it found it", () => {
    expect(lights(2.4).stands).toBeNull();
  });

  it("keeps a still light on the floor on Low and with Reduce motion", () => {
    const calm = [1.2, 2.4, 3.4].map((age) => lights(age, false));
    for (const { onFloor, over } of calm) {
      expect(over).toEqual([]);
      expect(onFloor).toHaveLength(1);
    }
    expect(new Set(calm.map((c) => c.onFloor[0].y)).size).toBe(1);
    expect(new Set(calm.map((c) => c.onFloor[0].radius)).size).toBe(1);
  });
});
