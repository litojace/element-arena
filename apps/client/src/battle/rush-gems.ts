import { CHARACTERS, type Fighter } from "@arena/shared";
import type Phaser from "phaser";
import { counterHeight, counterY, type CounterAt } from "./passive-marks";
import { hiddenFrom, type Viewer } from "./stealth";

/** Orb Rush: a gem's shape, `r` tall each way from its middle. */
export const diamond = (x: number, y: number, r: number) => [
  { x, y: y - r },
  { x: x + r * 0.7, y },
  { x, y: y + r },
  { x: x - r * 0.7, y },
];

/** One carried: half its height, and how far to the next. */
const CARRIED = 6;
const APART = 11;
/** The most drawn in the row. */
const MOST = 6;

/**
 * The gems a fighter carries, in a row under its feet: over its head its
 * nameplate hid them, and tall ears leave no room between. Under its
 * passive's counter, if it has one there.
 */
export function drawCarriedGems(
  g: Phaser.GameObjects.Graphics,
  viewer: Viewer,
  p: Fighter,
  at: CounterAt,
) {
  if (hiddenFrom(viewer, p)) return;
  const n = Math.min(p.gems ?? 0, MOST);
  const above = counterHeight(CHARACTERS[p.character].passive);
  const y = counterY(at.feetY + above, CARRIED, at.echo);
  for (let i = 0; i < n; i++) {
    const gem = diamond(at.x + (i - (n - 1) / 2) * APART, y, CARRIED);
    g.fillStyle(0xb06cff, 1).fillPoints(gem, true);
    g.lineStyle(1.5, 0xf1e2ff, 0.9).strokePoints(gem, true);
  }
}
