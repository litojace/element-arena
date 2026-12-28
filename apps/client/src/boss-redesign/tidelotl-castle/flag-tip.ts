// What shows over the water while the crab king is under: the top of the
// bubble that keeps its castle dry, the tip of the mast and the flag in it,
// and a trail of small bubbles.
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
/** The bubble's top: half its width, and how high it stands (px). */
const CAP = { wide: 43, high: 56 };
const FILM = 0xe8ffff,
  RIM = 0x1c6f8c;
/** Where small bubbles come up round it, and how large (px). */
const TRAIL: [x: number, y: number, size: number][] = [
  [-58, 5, 6],
  [55, 9, 5],
  [-36, 17, 4],
  [24, 19, 5.5],
];
/** How long one of them lasts, and how far it rises (s, px). */
const RISES = { every: 1.5, high: 16 };

/** The bubble's skin over the water, from its left foot to its right. */
const cap = (x: number, y: number, k: number, from = 0, to = 1) =>
  Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (1 + from + (to - from) * (i / 20));
    return {
      x: x + Math.cos(a) * CAP.wide * k,
      y: y + Math.sin(a) * CAP.high * k,
    };
  });
function paintTrail(
  g: Phaser.GameObjects.Graphics,
  { x, y }: { x: number; y: number },
  time: number,
  alpha: number,
) {
  TRAIL.forEach(([dx, dy, size], i) => {
    const u = (time / RISES.every + 0.4 + i * 0.27) % 1,
      shown = alpha * Math.sin(u * Math.PI),
      at = { x: x + dx, y: y + dy - RISES.high * u };
    g.fillStyle(FILM, 0.45 * shown).fillCircle(at.x, at.y, size);
    g.lineStyle(1.8, RIM, 0.8 * shown).strokeCircle(at.x, at.y, size);
    g.fillStyle(FOAM, shown).fillCircle(
      at.x - size * 0.3,
      at.y - size * 0.35,
      size * 0.3,
    );
  });
}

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
  // Where the bubble comes through the water.
  g.lineStyle(3, FOAM, 0.85 * alpha).strokeEllipse(x, y, CAP.wide * 2 + 8, 20);
  g.fillStyle(FILM, 0.3 * alpha).fillPoints(cap(x, y, 1), true);
  g.lineStyle(7, INK, alpha).lineBetween(x, y, x, top);
  g.lineStyle(3.6, WOOD, alpha).lineBetween(x, y, x, top);
  g.fillStyle(CLOTH, alpha).fillPoints(cloth, true);
  g.lineStyle(4, LIT, 0.8 * alpha).strokePoints(
    upper.map((p) => ({ x: p.x, y: p.y + 3.5 })),
  );
  g.lineStyle(2.4, INK, alpha).strokePoints(cloth, true, true);
  g.lineStyle(4.5, RIM, 0.85 * alpha).strokePoints(cap(x, y, 1));
  g.lineStyle(2.2, FOAM, alpha).strokePoints(cap(x, y, 0.97));
  g.lineStyle(4, FOAM, 0.9 * alpha).strokePoints(cap(x, y, 0.82, 0.14, 0.36));
  paintTrail(g, { x, y }, time, alpha);
}
