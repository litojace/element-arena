import { expect, it } from "vitest";
import { CARD_FLAT } from "../../apps/client/src/skins/auras";
import { LEAST_FLAT } from "../../apps/client/src/skins/auras/aura-kit";
import { pathRound } from "../../apps/client/src/skins/auras/body-path";

/** The menus' floor, the Plaza's, a card's and a match's. */
const FLOORS = [LEAST_FLAT, 18 / 48, CARD_FLAT, 0.65];
/** Half as thick as the thickest body on it, its outline with it. */
const THICK = 8.5;
const STEPS = 200;
const way = pathRound(0, Math.PI * 2, () => 53);

it.each(FLOORS)("never folds a thick body over itself, on floor %f", (flat) => {
  const inner = Array.from({ length: STEPS + 1 }, (_, i) => {
    const { x, y, out } = way(flat, i / STEPS);
    return { x: x - out.x * THICK, y: y - out.y * THICK, out };
  });
  for (let i = 1; i <= STEPS; i++) {
    const [p, q] = [inner[i - 1], inner[i]],
      // The way it goes: a quarter turn on from straight out.
      on = (q.x - p.x) * -q.out.y + (q.y - p.y) * q.out.x;
    expect(on, `step ${i}`).toBeGreaterThan(0);
  }
});

it.each(FLOORS)("goes on evenly along its length, on floor %f", (flat) => {
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const [p, q] = [way(flat, i / STEPS), way(flat, (i + 1) / STEPS)];
    return Math.hypot(q.x - p.x, q.y - p.y);
  });
  expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.05);
});
