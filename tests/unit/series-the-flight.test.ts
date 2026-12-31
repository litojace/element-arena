/** The box's flight is one throw, over the cut: the owner, 31 December, saw it
 *  float up and shoot down (episode 1). */
import { describe, expect, it } from "vitest";
import { ROAD, TOSSED } from "../../scripts/series/episodes/ep1/on-the-road";
import { SLOTH } from "../../scripts/series/episodes/ep1/sloth-time";
import { fallsAt, turnAt } from "../../scripts/series/episodes/ep1/the-fall";
import { boxGoes } from "../../scripts/series/episodes/ep1/the-trip";

const FRAME = 1 / 30;
interface Where {
  x: number;
  y: number;
  turn: number;
}
const up = (t: number): Where => {
  const at = boxGoes(t);
  if (!at) throw new Error(`The box is gone at ${t} s`);
  return { ...at, turn: at.turn + at.tip };
};
const down = (t: number): Where => ({ ...fallsAt(t), turn: turnAt(t) });
/** What the box does about then, a second and a second again. */
function movesAt(where: (t: number) => Where, t: number) {
  const [a, b, c] = [t - FRAME, t, t + FRAME].map(where);
  return {
    speed: Math.hypot(c.x - a.x, c.y - a.y) / (2 * FRAME),
    pull: (a.y - 2 * b.y + c.y) / FRAME ** 2,
    spin: (c.turn - a.turn) / (2 * FRAME),
  };
}
/** (The head that stops dead has pushed it off within two pictures.) */
const leaves = movesAt(up, TOSSED + 3.1 * FRAME),
  later = movesAt(up, TOSSED + 0.45),
  comes = movesAt(down, SLOTH.bubble - 1.01 * FRAME);

describe("the box's flight", () => {
  it("is fastest as it leaves that head, and slows on its way up", () =>
    expect(leaves.speed).toBeGreaterThan(1.1 * later.speed));
  it("comes back as fast as it left", () => {
    expect(comes.speed / leaves.speed).toBeGreaterThan(0.9);
    expect(comes.speed / leaves.speed).toBeLessThan(1.1);
  });
  it("is pulled down the same in both shots", () =>
    expect(comes.pull).toBeCloseTo(leaves.pull, 0));
  it("turns one way at one pace", () => {
    expect(later.spin).toBeCloseTo(leaves.spin, 3);
    expect(comes.spin).toBeCloseTo(leaves.spin, 3);
  });
  it("is where the one shot leaves it when the other begins", () => {
    const over = TOSSED + 0.9,
      { x } = up(over),
      still = ROAD.seconds - over + SLOTH.bubble;
    expect((fallsAt(0).x - x) / (still - SLOTH.bubble)).toBeCloseTo(
      (up(over).x - up(over - 0.1).x) / 0.1,
      0,
    );
  });
});
