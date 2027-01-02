/**
 * High Tide's foam runs in as one shore, closed and uneven, with round corners:
 * it was a near-perfect rectangle. It never shows the floor drier than it is.
 */
import { describe, expect, it } from "vitest";
import { shoreline } from "../../apps/client/src/boss-skills/tidelotl/shoreline";

const ends = ({ x, y, turn, long }: ReturnType<typeof shoreline>[number]) => {
  const dx = (Math.cos(turn) * long) / 2,
    dy = (Math.sin(turn) * long) / 2;
  return { from: { x: x - dx, y: y - dy }, to: { x: x + dx, y: y + dy } };
};

describe("High Tide's shoreline", () => {
  for (const [halfWide, halfTall] of [
    [780, 430],
    [500, 280],
    [240, 120],
  ])
    for (const count of [14, 18])
      it(`${count} stretches round ${halfWide} × ${halfTall}`, () => {
        const shore = shoreline(halfWide, halfTall, count);
        expect(shore).toHaveLength(count);
        for (const [i, stretch] of shore.entries()) {
          const { from, to } = ends(stretch),
            next = ends(shore[(i + 1) % count]).from;
          // Each begins where the last one ends, all the way round.
          expect(to.x).toBeCloseTo(next.x, 3);
          expect(to.y).toBeCloseTo(next.y, 3);
          // Water reaches the server's line or is ahead of it, never short.
          expect(Math.abs(from.x - 800)).toBeLessThanOrEqual(halfWide + 1e-6);
          expect(Math.abs(from.y - 450)).toBeLessThanOrEqual(halfTall + 1e-6);
        }
        // Not a box: most of it runs some way other than straight along a wall.
        const slanted = shore.filter(
          ({ turn }) => Math.abs(Math.sin(2 * turn)) > 0.02,
        );
        expect(slanted.length).toBeGreaterThan(count / 2);
      });
});
