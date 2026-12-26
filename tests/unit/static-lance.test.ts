import { describe, expect, it } from "vitest";
import { clearOf } from "../../apps/client/src/skill-fx/voltkit/static-lance";

/** How near the shaft (104 px, its point at 0, 0) comes to `face`. */
function nearest(face: { x: number; y: number }, points: number) {
  const [c, s] = [Math.cos(points + Math.PI), Math.sin(points + Math.PI)],
    along = Math.max(0, Math.min(104, face.x * c + face.y * s));
  return Math.hypot(face.x - c * along, face.y - s * along);
}
/** Its point down to the right, its tail up to the left. */
const LEANS = Math.atan2(0.95, 0.8);

describe("Static Lance stands clear of its thrower's face", () => {
  it.each([
    ["beside it", { x: -45, y: -29 }, LEANS],
    ["above it", { x: -5, y: -90 }, Math.PI / 2],
    ["on its other side", { x: 45, y: -29 }, Math.PI - LEANS],
  ])("when they stand %s", (_where, face, leans) => {
    expect(nearest(face, leans)).toBeLessThan(29);
    const stands = clearOf(face, leans);
    expect(nearest(face, stands)).toBeGreaterThan(29);
    // Still up off the floor.
    expect(Math.sin(stands)).toBeGreaterThan(0.5);
  });

  it("and as ever when they are further off", () => {
    expect(clearOf({ x: -200, y: -29 }, LEANS)).toBe(LEANS);
    expect(clearOf({ x: 60, y: 40 }, LEANS)).toBe(LEANS);
  });
});
