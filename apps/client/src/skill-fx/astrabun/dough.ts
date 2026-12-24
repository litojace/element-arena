import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fluff } from "../../fx-bits/fluff";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import { StillDrawings } from "../../graphics-list/still-drawings";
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

const ribbon = new BandShape();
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
    fill = (tone: number, strong: number, grow: number) => {
      ribbon.begin();
      for (let i = 0; i <= 6; i++) {
        const u = i / 6,
          w = thick * (0.32 + 0.68 * (2 * u - 1) ** 2) + grow,
          x = from.x + dx * u,
          y = from.y + dy * u,
          [wx, wy] = [(-dy / long) * w, (dx / long) * w];
        ribbon.add(x + wx, y + wy, x - wx, y - wy);
      }
      ribbon.fill(g.fillStyle(tone, strong));
    };
  fill(tones.ink, alpha ** 2, 1.5);
  fill(tones.top, alpha, 0);
}

/** The splats lying on the floor: their ink, and the dough on it. */
const lying = new StillDrawings<string>(24);
/**
 * Dough thrown flat on the floor round `at`: a splat with soft lobes. It
 * keeps its shape once it is all there (`landed` 1).
 */
export function splat(
  g: G,
  at: Pt,
  half: number,
  color: number,
  alpha: number,
  seed: number,
  landed: number,
) {
  if (landed < 1)
    return flatDough(g, at, half * landed, color, alpha ** 2, alpha, seed);
  // Its ink goes sooner than its dough: a drawing each.
  const name = `${half} ${color} ${seed}`,
    put = (part: string, strong: number, ink: number, dough: number) =>
      lying.put(g, `${part} ${name}`, at.x, at.y, strong, (g, own) =>
        flatDough(g, HERE, half, color, ink * own, dough * own, seed),
      );
  put("ink", alpha ** 2, 1, 0);
  put("dough", alpha, 0, 1);
}
const HERE: Pt = { x: 0, y: 0 };
/** A splat drawn out, its ink `ink` strong and its dough `dough`. */
function flatDough(
  g: G,
  at: Pt,
  half: number,
  color: number,
  ink: number,
  dough: number,
  seed: number,
) {
  if (half < 2) return;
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
  if (ink > 0) g.fillStyle(tones.ink, ink).fillPoints(shape(1.8, 0), true);
  if (dough <= 0) return;
  g.fillStyle(tones.shade, dough).fillPoints(shape(0, 0), true);
  g.fillStyle(tones.top, dough).fillPoints(shape(-3, 1.4), true);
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
  // It settles whole, and goes by fading: never by shrinking to specks.
  const alpha = 1 - smoothstep(0.45, 1, k);
  if (alpha <= 0.02) return;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.6 * hash(seed + i)) / count) * TAU,
      out = spread * (0.35 + 0.65 * ease(k)) * (0.8 + 0.3 * hash(seed + i * 3)),
      r = size * (0.7 + 0.5 * hash(seed + i * 5)),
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
