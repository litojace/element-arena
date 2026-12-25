import { describe, expect, it } from "vitest";
import {
  inSeen,
  pondReach,
  REACH,
  spotlightsSeen,
} from "../../apps/client/src/plaza/plaza-in-view";

const seen = { x0: 1000, y0: 500, x1: 1800, y1: 900 };

describe("what the Plaza's canvas can show", () => {
  it("keeps a thing whose edge reaches the view, from every side", () => {
    const r = REACH.dragonfly;
    expect(inSeen(seen, 1400, 700, r)).toBe(true);
    // Just off each edge, reaching in by a pixel; then a pixel short of it.
    for (const [x, y, dx, dy] of [
      [seen.x0 - r.side, 700, 1, 0],
      [seen.x1 + r.side, 700, -1, 0],
      [1400, seen.y0 - r.down, 0, 1],
      [1400, seen.y1 + r.up, 0, -1],
    ]) {
      expect(inSeen(seen, x + dx, y + dy, r)).toBe(true);
      expect(inSeen(seen, x, y, r)).toBe(false);
    }
  });

  it("counts the pond's jumping fish and ducks", () => {
    const pond = pondReach(200, 120);
    expect(inSeen(seen, 1400, seen.y1 + 120 + 60, pond)).toBe(true);
    expect(inSeen(seen, 1400, seen.y1 + 120 + 200, pond)).toBe(false);
  });

  it("keeps the spotlights while only a beam's end shows", () => {
    // The heads above the view, the light's pool inside it.
    const heads = [1300, 1400, 1500];
    expect(spotlightsSeen(seen, heads, 100, [{ x: 1400, y: 520 }], 73)).toBe(
      true,
    );
    // Heads and pools both above it.
    expect(spotlightsSeen(seen, heads, 100, [{ x: 1400, y: 400 }], 73)).toBe(
      false,
    );
  });
});
