import type { Fighter } from "@arena/shared";
import type Phaser from "phaser";
import { hiddenFrom, type Viewer } from "./stealth";

/** Orb Rush: a gem's shape, `r` tall each way from its middle. */
export const diamond = (x: number, y: number, r: number) => [
  { x, y: y - r },
  { x: x + r * 0.7, y },
  { x, y: y + r },
  { x: x - r * 0.7, y },
];

/** The gems each fighter carries, in a row over its head. */
export function drawCarriedGems(
  g: Phaser.GameObjects.Graphics,
  viewer: Viewer,
  players: readonly Fighter[],
) {
  for (const p of players) {
    if (hiddenFrom(viewer, p)) continue;
    const n = Math.min(p.gems ?? 0, 6);
    for (let i = 0; i < n; i++)
      g.fillStyle(0xb06cff, 1).fillPoints(
        diamond(p.x - ((n - 1) * 9) / 2 + i * 9, p.y - 62, 6),
        true,
      );
  }
}
