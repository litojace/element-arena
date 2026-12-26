import { describe, expect, it } from "vitest";
import { fewer, type Pt } from "../../apps/client/src/skins/signature/shapes";

/** How far `p` is from the line drawn through `pts`. */
const offLine = (p: Pt, pts: Pt[]) =>
  Math.min(
    ...pts.slice(1).map((b, i) => {
      const a = pts[i],
        dx = b.x - a.x,
        dy = b.y - a.y,
        k = Math.max(
          0,
          Math.min(
            1,
            ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
          ),
        );
      return Math.hypot(p.x - a.x - k * dx, p.y - a.y - k * dy);
    }),
  );
const line = (n: number, y: (x: number) => number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = (100 * i) / n;
    return { x, y: y(x) };
  });

/** `fewer` leaves out the corners of a drawn line that nobody would miss. */
describe("fewer corners", () => {
  it("draws a straight line from end to end", () => {
    const pts = line(20, (x) => 3 + x / 2);
    expect(fewer(pts, 0.2)).toEqual([pts[0], pts[20]]);
  });
  it("keeps a curve within its distance of every point, with half of them", () => {
    const pts = line(60, (x) => 12 * Math.sin(x / 16)),
      few = fewer(pts, 0.2);
    expect(few.length).toBeLessThan(30);
    for (const p of pts) expect(offLine(p, few)).toBeLessThanOrEqual(0.2);
  });
  it("keeps the tip of a point one step wide, and a line that turns back", () => {
    const spike = line(20, (x) => (x === 50 ? 9 : 0)),
      tip = spike[10];
    expect(fewer(spike, 0.2)).toContain(tip);
    const back = [0, 10, 20, 12, 4].map((x) => ({ x, y: 0 }));
    expect(fewer(back, 0.2)).toContain(back[2]);
  });
  it("leaves what is too short to leave out from", () => {
    for (const n of [0, 1, 2]) {
      const pts = line(4, (x) => x).slice(0, n);
      expect(fewer(pts, 1)).toEqual(pts);
    }
  });
});
