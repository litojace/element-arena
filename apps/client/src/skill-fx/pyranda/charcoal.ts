import { mixColour } from "../../animation/colour-cycle";
import { TAU, hash, type G } from "../../fx-kits";
import type { FireTones } from "../../ultimate-fx/flames";
import type { Pt } from "../../ultimate-fx/solids";

/**
 * Pyranda's charcoal: a lump broken into flat faces, each as light as it is
 * turned to the sky (upper left), with fire in the cracks between them.
 */
const COAL = { ink: 0x170d10, dark: 0x2c2025, lit: 0x7d6a6e, ash: 0xc9c0ba };
const FACES = 7;

export interface Lump extends Pt {
  r: number;
  turn: number;
  seed: number;
  /** Its height against its width: less than 1 lies on the floor. */
  flat?: number;
}
const cornerOf = ({ x, y, r, turn, seed, flat = 1 }: Lump, i: number): Pt => {
  const a = turn + ((i + 0.5 * hash(seed + i)) / FACES) * TAU,
    d = r * (0.8 + 0.3 * hash(seed + i * 3));
  return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * flat };
};
const faceTone = (way: number, ash: number) =>
  mixColour(
    mixColour(COAL.dark, COAL.lit, 0.5 + 0.5 * Math.cos(way + 2.3)),
    COAL.ash,
    ash,
  );

/** `heat` 0..1 lights its cracks, 2 is a flare; `ash` 0..1 greys it. */
export function charcoal(
  g: G,
  lump: Lump,
  heat: number,
  ash: number,
  tones: FireTones,
  alpha = 1,
) {
  if (alpha <= 0 || lump.r < 1) return;
  const { x, y, r, turn, seed, flat = 1 } = lump,
    corners = Array.from({ length: FACES }, (_, i) => cornerOf(lump, i)),
    // The faces meet off its middle, so it is a lump and not a wheel.
    top = {
      x: x + r * 0.28 * Math.cos(turn + seed),
      y: y + r * 0.28 * Math.sin(turn + seed) * flat - r * 0.12,
    };
  g.lineStyle(3.4, COAL.ink, alpha).strokePoints(corners, true, true);
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % FACES],
      way = Math.atan2((p.y + q.y) / 2 - y, (p.x + q.x) / 2 - x);
    g.fillStyle(faceTone(way, ash * 0.85), alpha).fillTriangle(
      top.x,
      top.y,
      p.x,
      p.y,
      q.x,
      q.y,
    );
  });
  if (heat <= 0.02) return;
  const glow = Math.min(1, heat),
    crack = (wide: number, tone: number, far: number) => {
      g.lineStyle(wide, tone, glow * alpha);
      for (let i = 0; i < FACES; i += 2) {
        const p = corners[i];
        g.lineBetween(
          top.x,
          top.y,
          top.x + (p.x - top.x) * far,
          top.y + (p.y - top.y) * far,
        );
      }
    };
  crack(r * 0.34, tones.deep, 0.94);
  crack(r * 0.2, heat > 1.2 ? tones.gold : tones.body, 0.88);
  crack(r * 0.09, heat > 1.2 ? tones.pale : tones.gold, 0.74);
}

/** One face broken off: a flat chip, turning as it flies. */
export function coalChip(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  heat: number,
  tones: FireTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  const at = (a: number, d: number): Pt => ({
      x: x + Math.cos(turn + a) * r * d,
      y: y + Math.sin(turn + a) * r * d,
    }),
    chip = [at(0, 1.1), at(1.9, 0.8), at(3.4, 0.9), at(4.8, 0.7)];
  g.lineStyle(3.2, COAL.ink, alpha).strokePoints(chip, true, true);
  g.fillStyle(faceTone(turn, 0), alpha).fillPoints(chip, true);
  // The side it broke from still burns.
  g.lineStyle(2.4, tones.gold, heat * alpha).lineBetween(
    chip[1].x,
    chip[1].y,
    chip[2].x,
    chip[2].y,
  );
}
