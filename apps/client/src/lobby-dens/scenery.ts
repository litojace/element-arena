/**
 * Clouds and far hills for the story's painted places (docs/story-scenery.md,
 * story/comic/scenery/paint/). Light from the upper left, the air paling with
 * distance, clouds of soft cotton puffs (owner, 8 Dec: every cloud the cotton
 * one). The dens' own views are modeled (scripts/den-blender).
 */
import { blob, fbm, hex, rng, type Ctx, type RGB } from "./paint-kit";

/** A cumulus of soft puffs over a flat, shaded base, lit on top. */
export function cumulus(
  c: Ctx,
  cx: number,
  cy: number,
  sz: number,
  seed: number,
  tint: { lit?: RGB; shade?: RGB; belly?: RGB } = {},
) {
  const r = rng(seed);
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const t = r() * 2 - 1;
    const top = Math.cos((t * Math.PI) / 2);
    puffs.push([
      cx + t * sz * 1.5,
      cy - r() * top * sz * 0.9,
      sz * (0.25 + top * 0.3 + r() * 0.15),
    ]);
  }
  blob(
    c,
    cx,
    cy + sz * 0.05,
    sz * 1.6,
    sz * 0.32,
    tint.belly ?? hex("#b4c4d8"),
    0.7,
  );
  for (const [px, py, pr] of puffs)
    blob(c, px, py, pr * 1.25, pr * 1.15, tint.shade ?? hex("#dfe7f1"), 0.85);
  for (const [px, py, pr] of puffs)
    blob(
      c,
      px + pr * 0.25,
      py - pr * 0.3,
      pr,
      pr * 0.9,
      tint.lit ?? [255, 255, 255],
      0.9,
    );
}

/** A ridge whose top runs on noise from x0 to x1, filled down to `bottom`. */
export function ridge(
  c: Ctx,
  x0: number,
  x1: number,
  bottom: number,
  base: number,
  amp: number,
  freq: number,
  seed: number,
  fill: string | CanvasGradient,
) {
  c.beginPath();
  c.moveTo(x0, bottom);
  for (let px = x0; px <= x1 + 2; px += 2)
    c.lineTo(px, base - (fbm(px / freq, 0.5, seed, 4) - 0.35) * amp);
  c.lineTo(x1, bottom);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
/** Where a ridge's top runs at x (the same noise). */
export const ridgeAt = (
  x: number,
  base: number,
  amp: number,
  freq: number,
  seed: number,
) => base - (fbm(x / freq, 0.5, seed, 4) - 0.35) * amp;
