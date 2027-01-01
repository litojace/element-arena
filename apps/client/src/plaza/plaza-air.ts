/**
 * The small things in the Plaza's air: leaves and petals falling from the
 * trees, the butterflies about them, and the dragonflies over the pond (what
 * keeps something between frames is made once for each Plaza).
 */
import { PLAZA_FISHING } from "../../../../packages/shared/src/plaza";
import { GFX } from "../hub-art/gfx";
import { inSeen, REACH, type SeenBox } from "./plaza-in-view";
import { POND } from "./plaza-scene-layout";
import type { Pt } from "./plaza-scene-types";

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

/** Dragonflies keep to the pond past this x: clear of an angler on the dock,
 * their line, and a caught fish (54 px long) from the bobber to the paw, by
 * half that fish and a dragonfly's own length. */
export const FLY_WEST = PLAZA_FISHING.bobber.x + 42;
/** Dragonflies over the pond: they hover, then dart to a new spot. Call it to
 * draw them; `flies` are where they are. */
export function dragonflies() {
  const flies = [0, 1, 2].map(
    (i): Pt & { tx: number; ty: number; wait: number; c: string } => ({
      x: FLY_WEST + 20 + i * 55,
      y: POND.y - 30 + i * 18,
      tx: FLY_WEST + 20 + i * 55,
      ty: POND.y - 30 + i * 18,
      wait: i * 0.7,
      c: ["#4fd0ff", "#ff7fb8", "#8fe36a"][i],
    }),
  );
  let last = 0;
  const draw = (g: CanvasRenderingContext2D, time: number, seen: SeenBox) => {
    const dt = Math.min(0.05, Math.max(0, time - last));
    last = time;
    for (const d of flies) {
      if ((d.wait -= dt) <= 0) {
        // A new spot over the open water or the reeds past it.
        const a = Math.random() * Math.PI * 2,
          r = 0.3 + Math.random() * 0.75;
        d.tx =
          FLY_WEST + Math.abs(Math.cos(a)) * (POND.x + POND.rx - FLY_WEST) * r;
        d.ty = POND.y + Math.sin(a) * POND.ry * r;
        d.wait = 1.2 + Math.random() * 2.5;
      }
      const k = Math.min(1, dt * 4);
      d.x += (d.tx - d.x) * k;
      d.y += (d.ty - d.y) * k;
      if (!inSeen(seen, d.x, d.y, REACH.dragonfly)) continue;
      const hx = d.x + Math.sin(time * 3 + d.c.length) * 2,
        hy = d.y - 34 + Math.sin(time * 5 + d.x) * 2,
        face = d.tx >= d.x ? 1 : -1;
      GFX.shadow(g, d.x, d.y, 5, 1.6, 0.14);
      // Eyes, a ringed body and four veined wings (gfx-animals.ts).
      GFX.dragonfly(g, time, hx, hy, face, d.c, d);
    }
  };
  return Object.assign(draw, { flies });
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
