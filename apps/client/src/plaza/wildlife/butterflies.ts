/** The butterflies over the flowering bushes. */
import type { Pt } from "../plaza-scene-types";

export function makeButterflies(flowers: readonly Pt[]) {
  const butterflies = Array.from({ length: 7 }, (_, i) => {
    const h = flowers[(i * 2) % flowers.length];
    return {
      hx: h.x,
      hy: h.y - 40,
      x: h.x,
      y: h.y - 40,
      ph: i * 1.3,
      c: [
        "#ffd65b",
        "#ffb3d1",
        "#bfe3ff",
        "#ffffff",
        "#c9a3ff",
        "#ffd65b",
        "#ff9b6a",
      ][i],
    };
  });
  function step(dt: number) {
    butterflies.forEach((b) => {
      b.ph += dt;
      b.x = b.hx + Math.sin(b.ph * 0.7) * 50 + Math.sin(b.ph * 1.9) * 14;
      b.y = b.hy + Math.cos(b.ph * 0.9) * 24 - 10 + Math.sin(b.ph * 3) * 6;
    });
  }
  return { butterflies, step };
}
