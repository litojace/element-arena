import { describe, expect, it } from "vitest";
import { STAR_TUNNEL } from "../../apps/client/src/skins/signature/star-tunnel";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

/** Every shape filled at `t` seconds, in the order it is drawn. */
function fills(t: number) {
  const shapes: { alpha: number; pts: Pt[] }[] = [];
  let alpha = 1;
  const g: unknown = new Proxy(
    {},
    {
      get:
        (_, name) =>
        (...args: unknown[]) => {
          if (name === "fillStyle") alpha = (args[1] as number) ?? 1;
          if (name === "fillPoints")
            shapes.push({ alpha, pts: args[0] as Pt[] });
          return g;
        },
    },
  );
  STAR_TUNNEL.draw(g as G, 0, 0, 1, t, g as G);
  return shapes;
}

// The owner, 24 Dec 2026: the tunnel ended cut straight across, and its
// half-clear star let the cut show.
describe("the star tunnel's far end", () => {
  it.each([0.3, 0.8, 1.4, 1.7])("runs out to a point at %s s", (t) => {
    // The first shape is the whole tunnel's ink, from its far end and back.
    const { pts } = fills(t)[0],
      a = pts[0],
      b = pts[pts.length - 1];
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(3);
  });
  it.each([0.3, 0.8, 1.4])("ends in a solid star at %s s", (t) => {
    // The star is drawn last: its ink, then its lit face.
    expect(fills(t).at(-1)!.alpha).toBe(1);
  });
});
