import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";

/**
 * Third-Eye Ray: "An instant beam toward your aim. Slows." No light: a
 * ribbon as wide as what it hits, rolled out at them and rippling, printed
 * with eye after eye that slides along it, as a hypnotist's does. It narrows
 * shut like an eye, and leaves whoever it met standing on a slow spiral.
 */
const LIFT = 12,
  FEET = 17,
  LASTS = 0.44,
  /** From one printed eye to the next (px). */
  APART = 40,
  /** How far it is cut in to its point at her end (px). */
  POINT = 14,
  /** The roll at its far end, across (px). */
  ROLL = 13;

/** An eye printed on the ribbon at `at`, seen along `angle`. */
function printed(
  fx: Fx,
  layer: number,
  at: Pt,
  angle: number,
  half: number,
  long: number,
  color: number,
  alpha: number,
) {
  const g = fx.stand(layer),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    /** Two arcs that meet in points ahead and behind. */
    lids = (k: number) => {
      const side = (s: number) =>
        Array.from({ length: 7 }, (_, i) => {
          const u = i / 6 - 0.5,
            along = u * 2 * long * k,
            across = s * Math.cos(u * Math.PI) * half * k;
          return {
            x: at.x + cos * along - sin * across,
            y: at.y + sin * along + cos * across,
          };
        });
      return [...side(1), ...side(-1).reverse()];
    };
  g.fillStyle(mixColour(color, MIND.ink, 0.55), alpha).fillPoints(
    lids(0.92),
    true,
  );
  g.fillStyle(MIND.pale, alpha).fillPoints(lids(0.66), true);
  g.fillStyle(MIND.ink, alpha).fillCircle(at.x, at.y, half * 0.34);
}

/** A slow spiral flat on the floor: the one it met is slowed. */
function spiral(fx: Fx, at: Pt, r: number, turn: number, alpha: number) {
  if (alpha <= 0.01) return;
  const pts = Array.from({ length: 34 }, (_, i) => {
    const u = i / 33,
      a = turn + u * TAU * 2.2;
    return {
      x: at.x + Math.cos(a) * r * u,
      y: at.y + Math.sin(a) * r * u * SQ,
    };
  });
  fx.ground.lineStyle(6, MIND.ink, 0.75 * alpha).strokePoints(pts);
  fx.ground.lineStyle(3, MIND.pale, alpha).strokePoints(pts);
}

/** The roll the ribbon comes off: a drum across its end, lit along the top. */
function roll(
  fx: Fx,
  layer: number,
  at: (d: number, side: number) => Pt,
  end: number,
  half: number,
  color: number,
  alpha: number,
) {
  const g = fx.stand(layer),
    drum = (thick: number, wide: number) => {
      const cap = (s: number) =>
        Array.from({ length: 5 }, (_, i) => {
          const a = (i / 4) * Math.PI;
          return at(
            end - s * Math.cos(a) * thick,
            s * (wide + Math.sin(a) * thick * 0.5),
          );
        });
      return [...cap(1), ...cap(-1)];
    },
    thick = Math.min(ROLL / 2, half * 0.6),
    stripe = (from: number, to: number, tone: number) =>
      g
        .fillStyle(tone, alpha)
        .fillPoints(
          [
            at(end + from * thick, -half),
            at(end + to * thick, -half),
            at(end + to * thick, half),
            at(end + from * thick, half),
          ],
          true,
        );
  g.fillStyle(MIND.ink, alpha).fillPoints(drum(thick + 2, half), true);
  g.fillStyle(mixColour(color, MIND.violet, 0.35), alpha).fillPoints(
    drum(thick, half),
    true,
  );
  stripe(-0.6, 0.1, mixColour(color, MIND.pale, 0.6));
  stripe(0.55, 0.95, mixColour(color, MIND.ink, 0.35));
}

const beam: MoveFx["beam"] = (scene, a, x, y, tx, ty, color, shot) => {
  const fx = fxFor(scene),
    long = Math.hypot(tx - x, ty - y),
    angle = Math.atan2(ty - y, tx - x),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    at = (d: number, side = 0): Pt => ({
      x: x + cos * d - sin * side,
      y: y - LIFT + sin * d + cos * side,
    }),
    start = Math.min(20, long * 0.3),
    // Behind both ends' fighters: it never lies over their faces.
    layer = Math.min(y, ty) + FEET - 10,
    apart = fx.lavish ? APART : APART * 1.6,
    folds = Math.max(2, Math.round(long / (fx.lavish ? 14 : 28)));
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      g = fx.stand(layer),
      // It opens in a blink, stands, and shuts to a line.
      open = smoothstep(-0.03, 0.05, t) * (1 - smoothstep(0.24, LASTS, t)),
      alpha = smoothstep(-0.02, 0.03, t) * (1 - smoothstep(0.36, LASTS, t)),
      half = a.radius * open,
      ripple = (d: number) =>
        fx.reduced
          ? 0
          : 2.6 *
            open *
            Math.sin(d * 0.075 - t * 16) *
            smoothstep(start, start + 40, d),
      /** Along one edge, from her end to the roll. */
      edge = (side: number) =>
        Array.from({ length: folds + 1 }, (_, i) => {
          const d = start + POINT + ((long - start - POINT) * i) / folds;
          return at(d, side + ripple(d));
        }),
      strip = (from: number, to: number) => [
        ...edge(from),
        ...edge(to).reverse(),
      ],
      band = (w: number) => [at(start), ...strip(-w, w)];
    g.fillStyle(MIND.ink, alpha).fillPoints(band(half + 2), true);
    g.fillStyle(mixColour(color, MIND.ink, 0.08), alpha).fillPoints(
      band(half),
      true,
    );
    // Its upper edge takes the light, its lower one is shaded.
    const lit = Math.cos(angle) >= 0 ? -1 : 1;
    for (const [side, tone] of [
      [lit, mixColour(color, MIND.pale, 0.7)],
      [-lit, mixColour(color, MIND.violet, 0.65)],
    ])
      g.fillStyle(tone, alpha).fillPoints(
        strip(side * half, side * half * 0.76),
        true,
      );
    const slides = fx.reduced ? 0 : (t * 210) % apart;
    for (let d = start + 26 + slides; d < long - 6; d += apart) {
      const ends =
        smoothstep(start + 12, start + 34, d) *
        (1 - smoothstep(long - 24, long - 6, d));
      if (ends > 0.05 && half > 2)
        printed(
          fx,
          layer,
          at(d, ripple(d)),
          angle,
          half * 0.86,
          17,
          color,
          alpha * ends,
        );
    }
    if (half > 2) roll(fx, layer, at, long, half, color, alpha);
    spiral(
      fx,
      { x: tx, y: ty + FEET },
      34 * smoothstep(-0.05, 0.16, t),
      fx.reduced ? 0 : -t * 5,
      1 - smoothstep(0.2, LASTS, t),
    );
  });
};
/** The spiral is the blow: `beam` has drawn it. */
const hit = () => undefined;
export const thirdEyeRay: MoveFx = { beam, hit };
