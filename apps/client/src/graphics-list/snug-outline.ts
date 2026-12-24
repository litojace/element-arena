import type { G } from "../fx-kits";

type Pt = { x: number; y: number };

/**
 * A convex outline of `sides` sides close round all that `draw` draws, with
 * `spare` left all round: what a picture of it is laid as. Its box would have
 * corners with nothing in them, which a renderer pays for all the same.
 * `sides` goes by four, so the outline stays inside that box.
 */
export function snugOutline(
  draw: (g: G) => void,
  sides: number,
  spare: number,
): Pt[] {
  const ways = Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2;
      return { x: Math.cos(a), y: Math.sin(a) };
    }),
    // How far the drawing reaches each way.
    reach = ways.map(() => -Infinity);
  draw(
    pointsTaker((x, y) =>
      ways.forEach((way, i) => {
        reach[i] = Math.max(reach[i], x * way.x + y * way.y);
      }),
    ),
  );
  if (!reach.every(Number.isFinite))
    throw new Error("snugOutline: nothing was drawn to go round");
  // Its corners are where each side meets the next.
  return ways.map((p, i) => {
    const next = (i + 1) % sides,
      q = ways[next],
      far = reach[i] + spare,
      far2 = reach[next] + spare,
      turn = p.x * q.y - p.y * q.x;
    return {
      x: (far * q.y - far2 * p.y) / turn,
      y: (far2 * p.x - far * q.x) / turn,
    };
  });
}

/** Points taken round an ellipse. */
const ROUND = 32;
/** Stands in for a layer: it only says where each filled shape has points. */
function pointsTaker(take: (x: number, y: number) => void) {
  const g = {
    fillStyle: () => g,
    fillPoints(points: readonly Pt[]) {
      for (const { x, y } of points) take(x, y);
      return g;
    },
    fillTriangle(...at: number[]) {
      for (let i = 0; i < 6; i += 2) take(at[i], at[i + 1]);
      return g;
    },
    fillEllipse(x: number, y: number, width: number, height: number) {
      for (let i = 0; i < ROUND; i++) {
        const a = (i / ROUND) * Math.PI * 2;
        take(x + (Math.cos(a) * width) / 2, y + (Math.sin(a) * height) / 2);
      }
      return g;
    },
  };
  return g as unknown as G;
}
