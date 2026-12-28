// The last of its castle over the water while the crab king is under: the tip
// of its mast and the flag on it, cutting along the surface.
import type Phaser from "phaser";

const INK = 0x06322c,
  WOOD = 0xf0d0a0,
  CLOTH = 0x2fae82,
  LIT = 0x8fe8bc,
  FOAM = 0xf2fffb;
/** How tall it stands, and the cloth's length and height (px). */
const TALL = 40,
  LONG = 30,
  HIGH = 19;
const STEPS = 6;

/** `time` runs its flutter; hold it still for Reduce motion. */
export function paintFlagTip(
  g: Phaser.GameObjects.Graphics,
  { x, y }: { x: number; y: number },
  time: number,
  alpha: number,
) {
  const top = y - TALL,
    wave = (u: number) => Math.sin(u * 5 - time * 9) * 3 * Math.min(1, u * 2),
    along = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS),
    edge = (side: 0 | 1) =>
      along.map((u) => ({
        x: x + LONG * u,
        // It narrows to its end, as on its castle.
        y: top + 2 + wave(u) + HIGH * (side ? 1 - 0.28 * u : 0.28 * u),
      })),
    [upper, lower] = [edge(0), edge(1)],
    cloth = [...upper, ...lower.reverse()];
  // Where the mast comes through the water.
  g.lineStyle(2, FOAM, 0.85 * alpha).strokeEllipse(x, y, 26, 9);
  g.lineStyle(7, INK, alpha).lineBetween(x, y, x, top);
  g.lineStyle(3.6, WOOD, alpha).lineBetween(x, y, x, top);
  g.fillStyle(CLOTH, alpha).fillPoints(cloth, true);
  g.lineStyle(4, LIT, 0.8 * alpha).strokePoints(
    upper.map((p) => ({ x: p.x, y: p.y + 3.5 })),
  );
  g.lineStyle(2.4, INK, alpha).strokePoints(cloth, true, true);
}
