import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";

/**
 * Kindle's lantern: a round one of folded paper that opens like an accordion
 * between two wooden rings. Unlit it is grey-green paper; lit, it glows from
 * the middle out. Tools only.
 */
const FOLDS = 7;
const WOOD = { ink: 0x2c1708, body: 0x8c4f24, lit: 0xd99a55 };

export function paperLantern(
  g: G,
  x: number,
  y: number,
  r: number,
  /** 0 folded flat, 1 round. */
  open: number,
  /** 0 dark, 1 alight. */
  lit: number,
  { paper, flame, ink }: { paper: number; flame: number; ink: number },
  alpha: number,
) {
  if (alpha <= 0 || r <= 1) return;
  const high = r * (0.16 + 0.8 * open),
    fold = (2 * high) / FOLDS,
    // A fold's half width at `v` (-1 top, 1 foot) of a round lantern.
    wide = (v: number) => r * Math.sqrt(Math.max(0.12, 1 - (v * 0.92) ** 2)),
    rows = Array.from({ length: FOLDS }, (_, i) => {
      const [a, b] = [(i / FOLDS) * 2 - 1, ((i + 1) / FOLDS) * 2 - 1],
        top = y + a * high,
        bulge = wide((a + b) / 2) + 2.5;
      return [
        { x: x - wide(a), y: top },
        { x: x + wide(a), y: top },
        { x: x + bulge, y: top + fold / 2 },
        { x: x + wide(b), y: top + fold },
        { x: x - wide(b), y: top + fold },
        { x: x - bulge, y: top + fold / 2 },
      ];
    });
  for (const row of rows)
    g.lineStyle(4.4, ink, alpha).strokePoints(row, true, true);
  rows.forEach((row, i) => {
    const v = ((i + 0.5) / FOLDS) * 2 - 1,
      warm = lit * (1 - 0.55 * Math.abs(v));
    g.fillStyle(mixColour(paper, flame, warm), alpha).fillPoints(row, true);
    // The under side of each fold is in shade.
    g.fillStyle(ink, 0.2 * alpha).fillPoints(
      [row[5], row[2], row[3], row[4]],
      true,
    );
  });
  // The flame through the paper.
  for (const [k, strength] of [
    [0.74, 0.4],
    [0.5, 0.55],
    [0.28, 0.9],
  ])
    g.fillStyle(0xfff6cf, strength * lit * alpha).fillEllipse(
      x,
      y + high * 0.1,
      2 * r * k,
      2 * high * k,
    );
  for (const side of [-1, 1]) {
    const at = y + side * high,
      w = 2 * wide(1) + 4;
    g.fillStyle(WOOD.ink, alpha).fillEllipse(x, at, w + 5, 13);
    g.fillStyle(WOOD.body, alpha).fillEllipse(x, at, w, 8.5);
    g.fillStyle(WOOD.lit, alpha).fillEllipse(x - 2, at - 1.4, w * 0.7, 3);
  }
}
