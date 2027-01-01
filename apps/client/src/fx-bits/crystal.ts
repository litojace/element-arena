import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import type { Aloft } from "../battle/cover-order";
import { TAU, hash, type G } from "../fx-kits";
import type { CrystalTones } from "../ultimate-fx/crystal";
import type { Pt } from "../ultimate-fx/solids";

const WHITE = 0xffffff,
  DEEP = 0x2a6aa8,
  NIGHT = 0x0b2a58;
/**
 * Ice of a colour, in the tones the crystal shapes take
 * (ultimate-fx/crystal.ts): Glacelle's own, or the one her skin gives.
 */
export const iceTones = (color: number): CrystalTones => ({
  ink: mixColour(color, NIGHT, 0.82),
  lit: mixColour(color, WHITE, 0.7),
  mid: mixColour(color, WHITE, 0.15),
  shade: mixColour(color, DEEP, 0.35),
  core: mixColour(color, WHITE, 0.92),
});

/**
 * A long crystal pointing along `rot`: a sharp nose, shoulders, a chipped
 * back. `roll` (-1 to 1) slides the ridge between its two faces, so it turns
 * over as it flies.
 */
export function shard(
  g: G,
  at: Pt,
  rot: number,
  long: number,
  half: number,
  roll: number,
  tones: CrystalTones,
  alpha = 1,
) {
  if (alpha <= 0 || long < 1.5) return;
  const c = Math.cos(rot),
    s = Math.sin(rot),
    p = (along: number, side: number): Pt => ({
      x: at.x + c * along * long - s * side * half,
      y: at.y + s * along * long + c * side * half,
    }),
    nose = p(0.62, 0),
    [up, down] = [p(0.12, -1), p(0.12, 1)],
    [backUp, backDown] = [p(-0.34, -0.62), p(-0.38, 0.5)],
    notch = p(-0.24, 0.05),
    ridge = roll * 0.55,
    // Its light side is the one facing up, whichever way it points.
    flip = c < 0,
    [litSide, darkSide] = flip ? [down, up] : [up, down],
    [litBack, darkBack] = flip ? [backDown, backUp] : [backUp, backDown],
    mid = p(0.12, flip ? -ridge : ridge);
  g.lineStyle(Math.min(3, 1.4 + half * 0.22), tones.ink, alpha).strokePoints(
    [nose, down, backDown, notch, backUp, up],
    true,
    true,
  );
  g.fillStyle(tones.shade, alpha).fillPoints(
    [nose, darkSide, darkBack, notch, mid],
    true,
  );
  g.fillStyle(tones.lit, alpha).fillPoints(
    [nose, litSide, litBack, notch, mid],
    true,
  );
  g.lineStyle(Math.max(1, half * 0.2), tones.core, alpha).lineBetween(
    nose.x,
    nose.y,
    mid.x,
    mid.y,
  );
}

/** A crystal standing in the floor: `high` px, leaning, lit on its left. */
export function spike(
  g: G,
  foot: Pt,
  high: number,
  half: number,
  lean: number,
  tones: CrystalTones,
  alpha = 1,
) {
  if (high < 1.5 || alpha <= 0) return;
  const tip = { x: foot.x + lean * high, y: foot.y - high },
    left = { x: foot.x - half, y: foot.y },
    right = { x: foot.x + half, y: foot.y },
    ridge = { x: foot.x + half * 0.25, y: foot.y + half * 0.35 };
  g.lineStyle(2.4, tones.ink, alpha).strokePoints(
    [tip, right, ridge, left],
    true,
    true,
  );
  g.fillStyle(tones.lit, alpha).fillPoints([tip, ridge, left], true);
  g.fillStyle(tones.shade, alpha).fillPoints([tip, right, ridge], true);
}

/**
 * Chips knocked off something hard, `t` seconds after: they fly from (x, y),
 * tumble, bounce once on the floor `under` px below and lie still as they
 * fade. `power` is how far they go, in px. Each is drawn on the `layer` of the
 * spot it lands on, so one that lands behind a fighter passes behind it.
 */
export function chips(
  layer: (footY: number, aloft: Aloft) => G,
  at: Pt,
  under: number,
  count: number,
  power: number,
  size: number,
  t: number,
  life: number,
  seed: number,
  tones: CrystalTones,
  /** Thrown `wide` radians either side of `way`; without it, all round. */
  toward?: { way: number; wide: number },
) {
  const alpha = 1 - smoothstep(0.65, 1, t / life);
  if (alpha <= 0) return;
  for (let i = 0; i < count; i++) {
    const own = hash(seed + i * 3.7),
      way = toward
        ? toward.way + toward.wide * (((i + own) / count) * 2 - 1)
        : (i / count) * TAU + own,
      far = power * (0.5 + 0.7 * hash(seed + i * 1.9)) * (1 - Math.exp(-6 * t)),
      up = 25 + 60 * own,
      // Up and down once, then a low hop, then it lies.
      lands = (up + Math.sqrt(up * up + 4 * 450 * under)) / 900,
      hop = 0.16,
      z =
        t < lands
          ? under + up * t - 450 * t * t
          : t < lands + hop
            ? 4 * Math.sin((Math.PI * (t - lands)) / hop)
            : 0,
      spun = (4 + 9 * own) * Math.min(t, lands + hop) * (i % 2 ? 1 : -1);
    const x = at.x + Math.cos(way) * far,
      foot = at.y + under + Math.sin(way) * far * 0.5;
    shard(
      layer(at.y + under + Math.sin(way) * power * 0.5, { x, up: z }),
      { x, y: foot - z },
      way + spun,
      size * (0.7 + 0.6 * own),
      size * 0.36,
      Math.sin(spun * 2),
      tones,
      alpha,
    );
  }
}
