/**
 * The small things in the Plaza's air: leaves and petals falling from the
 * trees, the butterflies about them, and the dragonflies over the pond (what
 * keeps something between frames is made once for each Plaza).
 */
import { GFX } from "../hub-art/gfx";
import { inSeen, REACH, type SeenBox } from "./plaza-in-view";
import type { Pt } from "./plaza-scene-types";
import { FLY_UP } from "./wildlife/dragonflies";

/** What falls from a tree needs of it: where, which kind, its own phase. */
interface FallingTree extends Pt {
  k: string;
  ph: number;
}

/**
 * Petals drifting down from the cherry trees and leaves from the autumn
 * ones: a few each, on a loop worked out from the time (nothing kept),
 * swaying as they fall and fading as they land.
 */
export function fallingLeaves(trees: readonly FallingTree[]) {
  const shedders = trees.filter((t) => t.k === "cherry" || t.k === "autumn");
  return (
    g: CanvasRenderingContext2D,
    time: number,
    vx0: number,
    vy0: number,
    vx1: number,
    vy1: number,
  ) => {
    for (const t of shedders) {
      if (
        t.x + 160 < vx0 ||
        t.x - 160 > vx1 ||
        t.y + 40 < vy0 ||
        t.y - 220 > vy1
      )
        continue;
      const cols =
        t.k === "cherry"
          ? ["#ffd0e2", "#ffffff", "#ff9fc4"]
          : ["#f2a33a", "#e8742e", "#ffd06a"];
      for (let i = 0; i < 6; i++) {
        const life = 5 + (i % 3),
          k = ((time + i * 1.37 + t.ph) % life) / life,
          sx = t.x - 60 + ((i * 47 + t.ph * 13) % 120),
          x = sx + Math.sin(time * 1.6 + i * 2.1) * 14 + k * 30,
          y = t.y - 150 + k * 170,
          a = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k * 6);
        g.globalAlpha = a * 0.9;
        g.fillStyle = cols[i % 3];
        g.beginPath();
        g.ellipse(
          x,
          y,
          3.2,
          1.6 + Math.abs(Math.sin(time * 4 + i)) * 1.4,
          time * 2 + i,
          0,
          7,
        );
        g.fill();
      }
    }
    g.globalAlpha = 1;
  };
}

/** The dragonflies over the pond, where wildlife/dragonflies.ts has them. */
export function drawDragonflies(
  g: CanvasRenderingContext2D,
  flies: readonly (Pt & { tx: number; c: string })[],
  time: number,
  seen: SeenBox,
) {
  for (const d of flies) {
    if (!inSeen(seen, d.x, d.y, REACH.dragonfly)) continue;
    const hx = d.x + Math.sin(time * 3 + d.c.length) * 2,
      hy = d.y - FLY_UP + Math.sin(time * 5 + d.x) * 2,
      face = d.tx >= d.x ? 1 : -1;
    GFX.shadow(g, d.x, d.y, 5, 1.6, 0.14);
    // Eyes, a ringed body and four veined wings (gfx-animals.ts).
    GFX.dragonfly(g, time, hx, hy, face, d.c, d);
  }
}

/** The daytime's small butterflies, and how big they are beside the ones
 * over the flower beds (1.3). */
const TREE_BUTTERFLIES = Array.from({ length: 10 }, (_, i) => ({
  c: ["#ffd65b", "#ffb3d1", "#bfe3ff"][i % 3],
  ph: i * 1.3,
}));
const TREE_BUTTERFLY = 0.9;

/** Small butterflies round the trees' feet, low over the grass their shadow
 * falls on: higher up they hung in the air beside a narrow crown. */
export function drawTreeButterflies(
  g: CanvasRenderingContext2D,
  trees: readonly Pt[],
  time: number,
  seen: SeenBox,
) {
  TREE_BUTTERFLIES.forEach((b, i) => {
    // Each by a tree of its own.
    const t = trees[Math.floor((i * trees.length) / TREE_BUTTERFLIES.length)],
      x = t.x + Math.sin(time * 0.8 + i) * 60,
      y = t.y - 8 + Math.sin(time * 1.3 + i * 2) * 14;
    if (inSeen(seen, x, y, REACH.butterfly))
      GFX.butterfly(g, time + b.ph, x, y, b.c, TREE_BUTTERFLY, b);
  });
}
