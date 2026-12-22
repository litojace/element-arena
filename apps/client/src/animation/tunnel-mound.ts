import type Phaser from "phaser";
import { heap, SOIL_TONES as SOIL } from "../fx-bits/soil";
import { leaf } from "../ultimate-fx/solids";

/**
 * Pangrove underground (Tunnel): the same earth and leaf plates as its burrow
 * and the turf it comes up through (skill-fx/pangrove/tunnel.ts), heaped over
 * it as it digs along. Everyone sees it: it is how the opponent knows where
 * Pangrove is, so it stays one dark-edged heap with bright plates on it.
 */
const PLATE = { ink: 0x12301b, dim: 0x57b04c, lit: 0xc7e88a, keel: 0xf0ffc4 };
/** Its three plates along the crest: where, how tall, on a heap of size 1. */
const PLATES = [
  { at: -0.5, high: 0.62 },
  { at: 0.5, high: 0.62 },
  { at: 0, high: 0.86 },
];
const CLODS = 6;

export function drawTunnelMound(
  g: Phaser.GameObjects.Graphics,
  /** How far its clods have turned, and the way it digs (radians). */
  mound: { churn: number; heading: number },
  /** The middle of the heap, and half its height on the floor. */
  { x, y, r }: { x: number; y: number; r: number },
  alpha: number,
) {
  const ahead = Math.cos(mound.heading),
    foot = y + r * 0.34;
  g.fillStyle(0x000000, 0.22 * alpha).fillEllipse(
    x,
    y + r * 0.3,
    r * 2.5,
    r * 0.9,
  );
  // The heap, and the lower earth it pushes in front of it.
  heap(g, { x, y: foot }, r * 2.15, r * 0.92, ahead * r * 0.14, 3, alpha);
  heap(
    g,
    { x: x + ahead * r * 0.62, y: foot + r * 0.1 },
    r * 1.05,
    r * 0.42,
    ahead * r * 0.12,
    8,
    alpha,
  );
  // Clods that turn over on its near side as it digs along.
  for (let i = 0; i < CLODS; i++) {
    const turn = mound.churn + (i * Math.PI * 2) / CLODS,
      near = Math.sin(turn);
    if (near < -0.2) continue;
    const px = x + Math.cos(turn) * r * 0.82,
      py = y + r * (0.06 + 0.3 * near);
    g.fillStyle(SOIL.ink, alpha).fillCircle(px, py, r * 0.15 + 1.4);
    g.fillStyle(i % 2 ? SOIL.pale : SOIL.stone, alpha).fillCircle(
      px,
      py,
      r * 0.15,
    );
  }
  // The tips of its plates: the only part of Pangrove that shows.
  for (const { at, high } of PLATES) {
    const root = { x: x + at * r * 0.95, y: y - r * (0.44 - 0.3 * at * at) },
      tip = {
        x: root.x + r * (0.2 * at + 0.24 * ahead),
        y: root.y - r * high,
      };
    leaf(g, root, { x: tip.x, y: tip.y - 2.4 }, r * 0.27 + 2, PLATE.ink, alpha);
    leaf(g, root, tip, r * 0.27, PLATE.lit, alpha);
    leaf(
      g,
      { x: root.x + r * 0.1, y: root.y },
      tip,
      r * 0.15,
      PLATE.dim,
      alpha,
    );
    g.lineStyle(1.4, PLATE.keel, alpha).lineBetween(
      root.x,
      root.y,
      tip.x,
      tip.y,
    );
  }
}
