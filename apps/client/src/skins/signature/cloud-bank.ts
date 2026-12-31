import { billow, type G, type Pt, type Stage } from "./shapes";

/** A small bank of cloud that something comes out of, or goes into: its
 *  parts, `[x, y, r]` from its middle, and its colours. */
export interface CloudBank {
  puffs: readonly (readonly [number, number, number])[];
  ink: number;
  base: number;
  lit: number;
}

/**
 * Draws it round `at`, `grown` of the way up (0 to 1), its edge rolling with
 * `roll`. A cloud is soft: it may thin out where it stands (`faded`), unlike
 * the solid things it hides.
 */
export function drawCloudBank(
  g: G,
  s: Stage,
  { puffs, ink, base, lit }: CloudBank,
  at: Pt,
  grown: number,
  roll: number,
  plain: boolean,
) {
  if (grown <= 0) return;
  const layer = (tone: number, grow: number, dy: number) => {
    g.fillStyle(tone);
    for (const [i, [x, y, r]] of puffs.entries())
      g.fillPoints(
        billow(r * grow * grown, r * 0.82 * grow * grown, i + 3, {
          roll,
          n: plain ? 16 : 26,
        }).map((p) => s.at({ x: at.x + x + p.x, y: at.y + y + dy + p.y })),
        true,
      );
  };
  layer(ink, 1.09, 0);
  layer(base, 1, 0);
  layer(lit, 0.66, -4);
}
