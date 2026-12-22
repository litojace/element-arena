import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fluff } from "../../fx-bits/fluff";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type G } from "../../fx-kits";
import { MOONLIT } from "../../ultimate-fx/full-moon";
import type { Pt } from "../../ultimate-fx/solids";
import type { HitFx } from "../move";

/** From a fighter's place down to the ground under its feet (px). */
export const FEET = 17;

/** Rice dough and its flour: matte, warm white, shaded in her colour. */
export const doughTones = (color: number) => ({
  ink: MOONLIT.ink,
  shade: mixColour(mixColour(0xffffff, MOONLIT.rose, 0.2), color, 0.36),
  top: mixColour(0xfffaf2, color, 0.1),
});

/**
 * A lump of dough resting on `foot`, `half` px each way and `high` px tall:
 * round on top, flat below, no shine.
 */
export function lump(
  g: G,
  foot: Pt,
  half: number,
  high: number,
  color: number,
  alpha: number,
) {
  if (half < 1 || alpha <= 0) return;
  const tones = doughTones(color),
    /** The outline `grow` px out, its light part pulled up and left. */
    shape = (grow: number, share = 1, left = 0, up = 0) =>
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * TAU,
          v = Math.sin(a);
        return {
          x: foot.x - left + Math.cos(a) * (half * share + grow),
          y:
            foot.y -
            up +
            v * ((v < 0 ? high : Math.min(high, half * 0.32)) * share + grow),
        };
      });
  // Fading, the ink goes first, or it would show through.
  g.fillStyle(tones.ink, alpha ** 2).fillPoints(shape(1.9), true);
  g.fillStyle(tones.shade, alpha).fillPoints(shape(0), true);
  g.fillStyle(tones.top, alpha).fillPoints(
    shape(0, 0.78, half * 0.12, high * 0.13),
    true,
  );
}

/** A string of dough from `from` to `to`, thin in the middle. */
export function stretch(
  g: G,
  from: Pt,
  to: Pt,
  thick: number,
  color: number,
  alpha: number,
) {
  if (thick <= 0.2 || alpha <= 0) return;
  const tones = doughTones(color),
    [dx, dy] = [to.x - from.x, to.y - from.y],
    long = Math.max(1, Math.hypot(dx, dy)),
    side = (s: number, grow: number) =>
      Array.from({ length: 7 }, (_, i) => {
        const u = i / 6,
          w = s * (thick * (0.32 + 0.68 * (2 * u - 1) ** 2) + grow);
        return {
          x: from.x + dx * u - (dy / long) * w,
          y: from.y + dy * u + (dx / long) * w,
        };
      }),
    ribbon = (grow: number) => [...side(1, grow), ...side(-1, grow).reverse()];
  g.fillStyle(tones.ink, alpha ** 2).fillPoints(ribbon(1.5), true);
  g.fillStyle(tones.top, alpha).fillPoints(ribbon(0), true);
}

/** Dough thrown flat on the floor round `at`: a splat with soft lobes. */
export function splat(
  g: G,
  at: Pt,
  half: number,
  color: number,
  alpha: number,
  seed: number,
) {
  if (half < 2 || alpha <= 0) return;
  const tones = doughTones(color),
    shape = (grow: number, up: number) =>
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * TAU,
          r =
            half *
              (0.84 +
                0.13 * Math.sin(a * 5 + seed) +
                0.07 * Math.sin(a * 3 + seed * 2)) +
            grow;
        return {
          x: at.x + Math.cos(a) * r,
          y: at.y - up + Math.sin(a) * r * 0.5,
        };
      });
  g.fillStyle(tones.ink, alpha ** 2).fillPoints(shape(1.8, 0), true);
  g.fillStyle(tones.shade, alpha).fillPoints(shape(0, 0), true);
  g.fillStyle(tones.top, alpha).fillPoints(shape(-3, 1.4), true);
}

/** Puffs of flour rolling out from `foot` over `spread` px, low. */
export function flour(
  fx: Fx,
  foot: Pt,
  spread: number,
  size: number,
  count: number,
  k: number,
  color: number,
  seed: number,
) {
  // It settles: each puff gets smaller, and fades only at the very end.
  const alpha = 1 - smoothstep(0.7, 1, k);
  if (alpha <= 0.02) return;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.6 * hash(seed + i)) / count) * TAU,
      out = spread * (0.35 + 0.65 * ease(k)) * (0.8 + 0.3 * hash(seed + i * 3)),
      r = size * (0.7 + 0.5 * hash(seed + i * 5)) * (1 - 0.75 * k * k),
      at = {
        x: foot.x + Math.cos(a) * out,
        y: foot.y + Math.sin(a) * out * 0.5,
      };
    fluff(
      fx.stand(at.y),
      [
        { x: at.x - r * 0.7, y: at.y - r * 0.4, r: r * 0.7 },
        { x: at.x + r * 0.5, y: at.y - r * 0.7, r },
      ],
      doughTones(color),
      alpha,
    );
  }
}

/** A bonk: flour knocked off whoever it hits. */
export const flourKnocked: HitFx = (scene, x, y, color, shot, at) => {
  const fx = fxFor(scene);
  shot(300, (k) => {
    const here = at?.() ?? { x, y };
    flour(
      fx,
      { x: here.x, y: here.y + FEET - 3 },
      26,
      5.5,
      fx.lavish ? 5 : 3,
      k,
      color,
      hash(x + y) * 40,
    );
  });
};

/** Flour on the floor over what a swing reaches: a fan with a clear edge. */
export function flouredFan(
  fx: Fx,
  at: Pt,
  range: number,
  angle: number,
  spread: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  const edge = Array.from({ length: 25 }, (_, i) => {
    const a = angle - spread + (2 * spread * i) / 24;
    return { x: at.x + Math.cos(a) * range, y: at.y + Math.sin(a) * range };
  });
  fx.ground
    .fillStyle(mixColour(color, 0xffffff, 0.5), 0.26 * alpha)
    .fillPoints([at, ...edge], true);
  fx.ground.lineStyle(4, MOONLIT.ink, 0.4 * alpha).strokePoints(edge);
  fx.ground.lineStyle(2, 0xfffaf2, alpha).strokePoints(edge);
}
