import { expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import { leaf } from "../../apps/client/src/ultimate-fx/solids";
import { garden } from "../../apps/client/src/ultimate-fx/overgrowth";
import { fakeScene } from "./ultimate-scene";

/*
 * A renderer pays for every pixel a shape covers, seen or not, and for each
 * triangle's edges: Mossloth's garden took 14 ms a frame of a match on Low
 * (docs/network-performance.md).
 */
type Pt = { x: number; y: number };
/** The outlines drawn while `draw` runs. */
function outlinesOf(draw: (g: any) => void) {
  const { graphics, outlines } = fakeScene();
  draw(graphics());
  return outlines;
}
/** How far `p` is from the line round `outline`. */
const offLine = (p: Pt, outline: Pt[]) =>
  Math.min(
    ...outline.map((a, i) => {
      const b = outline[(i + 1) % outline.length],
        dx = b.x - a.x,
        dy = b.y - a.y,
        long2 = dx * dx + dy * dy,
        t = long2
          ? Math.min(
              1,
              Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long2),
            )
          : 0;
      return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
    }),
  );

it.each([
  ["as wide as usual where it grows from", undefined, 0.7, 8],
  ["growing from a point", 0, 0, 10],
])("draws a leaf's whole outline, %s", (_what, stem, foot, most) => {
  const [drawn, ...more] = outlinesOf((g) =>
      leaf(g, { x: 10, y: 20 }, { x: 110, y: 20 }, 12, 0xffffff, 1, stem),
    ),
    corners = [
      [0, foot],
      [0.18, 0.82],
      [0.45, 1],
      [0.8, 0.6],
      [1, 0],
    ].flatMap(([along, wide]) =>
      [-1, 1].map((side) => ({
        x: 10 + 100 * along,
        y: 20 + 12 * wide * side,
      })),
    );
  expect(more).toEqual([]);
  for (const p of corners) expect(offLine(p, drawn)).toBeLessThan(1e-9);
  expect(drawn.length).toBeLessThanOrEqual(most);
});

it("paints the soil under a garden only where it shows", () => {
  const { graphics, ellipses } = fakeScene(),
    zone: Zone = {
      id: 7,
      owner: "me",
      x: 500,
      y: 400,
      radius: 230,
      born: 0,
      until: 2.5,
      nextTick: 0,
      ability: CHARACTERS.mossloth.skills[ULT_SLOT],
      color: 0x5cb552,
    };
  garden(graphics(), zone, 0.5, 1000);
  // Its turf, and not the soil under all of it besides.
  expect(ellipses.filter(([, , wide]) => wide > 400)).toHaveLength(1);
});
