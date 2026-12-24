import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { leaf } from "../ultimate-fx/solids";
import type { StoneTones } from "./stone";

type Pt = { x: number; y: number };
/**
 * Wombolder's earth, the same in its ultimate and its skills. A clod of it is
 * a `roughStone` (stone.ts) in these tones.
 */
export const SOIL_TONES: StoneTones = {
  ink: 0x2b1d12,
  stone: 0x6e4c30,
  shade: 0x432c1b,
  pale: 0xa87a4c,
};
/** The earth with a move's own colour in it (a skin's, or the champion's). */
export const soilOf = (color: number): StoneTones => ({
  ink: SOIL_TONES.ink,
  stone: mixColour(SOIL_TONES.stone, color, 0.22),
  shade: mixColour(SOIL_TONES.shade, color, 0.1),
  pale: mixColour(SOIL_TONES.pale, color, 0.3),
});

/** The grass on it, with enough of the move's colour for a skin's to show. */
export const turfOf = (color: number) => mixColour(0x5cb552, color, 0.38);

/** A tuft of that grass, three blades from `foot`, blown `lean` along x. */
export function tuft(
  g: G,
  foot: Pt,
  high: number,
  lean: number,
  color: number,
  alpha = 1,
) {
  for (const side of [-6, 0, 6])
    leaf(
      g,
      { x: foot.x + side * 0.4, y: foot.y + 3 },
      {
        x: foot.x + side + lean,
        y: foot.y - high * (side ? 0.7 : 1),
      },
      2.2,
      color,
      alpha,
    );
}

/** A heap of earth, its crest thrown forward by `curl`, lit from the left. */
export function heap(
  g: G,
  foot: Pt,
  w: number,
  h: number,
  curl: number,
  seed: number,
  alpha = 1,
  tones: StoneTones = SOIL_TONES,
) {
  if (h < 1.5 || alpha <= 0) return;
  const n = 10,
    line = (high: number, wide: number, from = 0, to = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = from + ((to - from) * i) / n,
          up = Math.sin(k * Math.PI) ** 0.6,
          lump = 1 + 0.07 * (hash(seed + Math.round(k * 10)) - 0.5) * up;
        return {
          x: foot.x + (k - 0.5) * w * wide + curl * up * up,
          y: foot.y - h * high * up * lump,
        };
      }),
    belly = (drop: number, wide = 1) =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6) * Math.PI;
        return {
          x: foot.x + (Math.cos(a) * w * wide) / 2,
          y: foot.y + Math.sin(a) * w * 0.12 + drop,
        };
      });
  g.fillStyle(tones.ink, alpha).fillPoints(
    [...line(1 + 2.4 / h, 1 + 4 / w), ...belly(1.8, 1 + 4 / w)],
    true,
  );
  g.fillStyle(tones.stone, alpha).fillPoints(
    [...line(1, 1), ...belly(0)],
    true,
  );
  g.fillStyle(tones.shade, 0.55 * alpha).fillPoints(
    [...line(0.94, 0.96, 0.55, 1), ...belly(0, 0.94).slice(0, 4)],
    true,
  );
  g.fillStyle(tones.pale, alpha).fillPoints(
    [...line(0.93, 0.92, 0.1, 0.58), ...line(0.55, 0.86, 0.12, 0.5).reverse()],
    true,
  );
}
