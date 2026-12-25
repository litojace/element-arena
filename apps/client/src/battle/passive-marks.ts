import type Phaser from "phaser";
import { MOSS, PLATES } from "../../../../packages/shared/src/index";
import { groundHeight } from "../../../../packages/shared/src/world-art";

/**
 * The counters of the passives everyone can read, under a fighter's feet
 * (the nameplate covers the space above its head): Pangrove's plates and
 * Mossloth's moss.
 */
type G = Phaser.GameObjects.Graphics;
/**
 * How wide the ring round a fighter's feet can get, its stroke included: low
 * on health (76, 4 thick), or an Echo's (84, 4 thick). Counters keep clear
 * of it and never move as the ring changes.
 */
const RING = 80;
const ECHO_RING = 88;
const GAP = 2;
/** Half a leaf's height, and a dot's. */
const LEAF = 6;
const DOT = 3;
/** The middle of a counter `half` tall under the ring at `feetY`. */
export const counterY = (feetY: number, half: number, echo = false) =>
  feetY + groundHeight(echo ? ECHO_RING : RING) / 2 + GAP + half;
/** How tall the counter a passive has there is: what goes under it starts
 *  that much lower (Orb Rush's gems, rush-gems.ts). */
export const counterHeight = (passive?: string) =>
  passive === "plates"
    ? 2 * LEAF + GAP
    : passive === "moss"
      ? 2 * DOT + GAP
      : 0;
/** Whose counter: where its ground is, and whether it is an Echo. */
export interface CounterAt {
  x: number;
  feetY: number;
  echo?: boolean;
}
/** What a fighter's counter tells: its passive's plates left, or its moss. */
export type PassiveCount = { plates: number } | { moss: number };

/**
 * A fighter's counter, on the floor over what moves lay there (the turf
 * Tunnel throws back, Lazy Swap's leaves) and under every fighter.
 */
export function drawPassiveCount(
  fx: { readonly floorSolid: G },
  at: CounterAt,
  count: PassiveCount,
) {
  if ("plates" in count) drawPlates(fx.floorSolid, at, count.plates);
  else drawMossCount(fx.floorSolid, at, count.moss);
}

/** Pangrove's leaves: lit while the plate holds, an empty outline after. */
function drawPlates(g: G, at: CounterAt, plates: number) {
  const y = counterY(at.feetY, LEAF, at.echo);
  for (let i = 0; i < PLATES.max; i++) {
    const px = at.x + (i - (PLATES.max - 1) / 2) * 14,
      leaf = [
        { x: px, y: y - LEAF },
        { x: px + 5, y },
        { x: px, y: y + LEAF },
        { x: px - 5, y },
      ];
    if (i < plates) g.fillStyle(0x9be37a, 1).fillPoints(leaf, true);
    g.lineStyle(1.5, 0x2a1a0e, i < plates ? 0.9 : 0.5).strokePoints(leaf, true);
  }
}

/** Mossloth's stacks: a dot each. */
function drawMossCount(g: G, at: CounterAt, moss: number) {
  const y = counterY(at.feetY, DOT, at.echo);
  for (let i = 0; i < MOSS.max; i++)
    g.fillStyle(i < moss ? 0x8fd36a : 0x2f4a2a, i < moss ? 1 : 0.6).fillCircle(
      at.x + (i - (MOSS.max - 1) / 2) * 8,
      y,
      DOT,
    );
}
