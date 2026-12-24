import { mixColour } from "../../animation/colour-cycle";
import { TAU, hash, type G } from "../../fx-kits";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { chipsHit } from "../chips-hit";

/**
 * Mossloth's greens, the same as its garden's (ultimate-fx/overgrowth.ts),
 * and the soft moss its small things are made of.
 */
export const GREEN = {
  ink: 0x16301d,
  shade: 0x3f8a43,
  leaf: 0x5cb552,
  lit: 0xa8e07a,
  lime: 0xe2ffa6,
};
export interface MossTones {
  ink: number;
  shade: number;
  leaf: number;
  lit: number;
}
/** Moss with a move's own colour in it (a skin's, or the champion's). */
export const mossOf = (color: number): MossTones => ({
  ink: GREEN.ink,
  shade: mixColour(GREEN.shade, color, 0.15),
  leaf: mixColour(GREEN.leaf, color, 0.3),
  lit: mixColour(GREEN.lit, color, 0.25),
});

/** A cushion of moss: a fuzzy round clump, lit from the upper left. */
export function clump(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  seed: number,
  tones: MossTones,
  alpha: number,
) {
  if (r < 0.6 || alpha <= 0) return;
  const tufts = Array.from({ length: 7 }, (_, i) => {
    const a = turn + (i * TAU) / 7;
    return {
      x: x + Math.cos(a) * r * 0.62,
      y: y + Math.sin(a) * r * 0.62,
      r: r * (0.4 + 0.14 * hash(seed + i)),
    };
  });
  g.fillStyle(tones.ink, alpha);
  for (const t of tufts) g.fillCircle(t.x, t.y, t.r + 1.5);
  g.fillStyle(tones.leaf, alpha).fillCircle(x, y, r * 0.8);
  for (const t of tufts) g.fillCircle(t.x, t.y, t.r);
  g.fillStyle(tones.lit, alpha).fillCircle(x - r * 0.26, y - r * 0.3, r * 0.42);
}

/** A tuft standing in the floor: blades of moss fanned out, `up` 0 to 1. */
export function tuft(
  g: G,
  foot: Pt,
  h: number,
  up: number,
  tones: MossTones,
  alpha: number,
) {
  if (up <= 0.02 || alpha <= 0) return;
  const blades = [-0.95, -0.5, 0, 0.45, 0.9],
    draw = (grow: number, tone: (i: number) => number) =>
      blades.forEach((lean, i) => {
        const long = h * up * (1 - 0.32 * Math.abs(lean)) + grow;
        leaf(
          g,
          { x: foot.x + lean * h * 0.22, y: foot.y },
          {
            x: foot.x + lean * h * 0.85,
            y: foot.y - long,
          },
          h * 0.14 + grow * 0.7,
          tone(i),
          alpha,
        );
      });
  draw(1.8, () => tones.ink);
  draw(0, (i) => (i < 2 ? tones.lit : i === 2 ? tones.leaf : tones.shade));
}

/** Bits of moss and leaf off whoever Mossloth hits. */
export const mossHit = chipsHit((color) => {
  const tones = mossOf(color);
  return (g, c) => clump(g, c.x, c.y, c.r, c.turn, c.seed, tones, c.alpha);
});
