/**
 * The sky over Dozy Heights and the sea of cloud under it: the dome of the
 * hour (heights-light.ts), stars, the crescent moon, and cotton clouds
 * (owner, 8 Dec: every cloud the cotton one) in rows that grow toward the
 * eye, their sunward shoulders lit, their far sides violet.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  blob,
  bloom,
  css,
  fbm,
  mix,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import type { HeightsLight } from "./heights-light";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const TAU = Math.PI * 2;

/** Where the moon hangs in the wide view: clear of the Nest, and small. */
export interface Moon {
  x: number;
  y: number;
  r: number;
  /** Which limb is lit, if not the light's side (the same moon all night). */
  lit?: -1 | 1;
}
export const MOON: Moon = { x: W * 0.415, y: H * 0.235, r: 46 };

/** The sky to a little under the horizon, the sun's bloom, a faint mottle. */
export function dome(c: Ctx, light: HeightsLight) {
  const g = c.createLinearGradient(0, 0, 0, HY + 10);
  for (const [at, col] of light.sky) g.addColorStop(at, css(col));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const [gx, gy] = [light.glowAt[0] * W, light.glowAt[1] * H];
  bloom(c, gx, gy, W * 0.5, H * 0.62, light.glow, 0.7);
  bloom(c, gx, gy, W * 0.16, H * 0.3, light.glowCore, 0.65);
  if (light.disc) {
    bloom(c, gx, gy, 150, 150, light.glowCore, 0.95);
    c.beginPath();
    c.arc(gx, gy, 46, 0, TAU);
    c.fillStyle = css(light.glowCore);
    c.fill();
  }
  texture(c, 0, 0, W, HY, 6, (x, y) => {
    const n = fbm(x / 460, y / 170, 4, 3) - 0.5;
    const col = n > 0 ? light.glow : light.sky[0][1];
    return [col[0], col[1], col[2], Math.abs(n) * 60];
  });
}

/** Stars: thick overhead and on the side away from the sun, none low down. */
export function starField(c: Ctx, light: HeightsLight, moon: Moon = MOON) {
  if (light.stars <= 0) return;
  const r = rng(271);
  for (let i = 0; i < 620; i++) {
    const x = r() * W,
      y = r() * HY * 0.86;
    const dark =
      (1 - y / (HY * 0.86)) * (0.35 + 0.65 * Math.min(1, (x / W) * 1.3));
    const k = r();
    if (k > dark) continue;
    if (Math.hypot(x - moon.x, y - moon.y) < moon.r * 1.7) continue;
    const big = r() > 0.93;
    const s = big ? 2.3 + r() : 0.9 + r() * 0.9;
    const col: RGB = r() < 0.3 ? [255, 236, 200] : [232, 226, 255];
    if (big) blob(c, x, y, 11, 11, col, 0.4 * light.stars);
    c.beginPath();
    c.arc(x, y, s, 0, TAU);
    c.fillStyle = css(col, (0.4 + r() * 0.5) * dark ** 0.4 * light.stars);
    c.fill();
  }
}

/**
 * The crescent moon. Its lit limb turns to the sun, which is under the
 * horizon on the light's side, so the crescent opens up and away from it.
 */
export function crescentMoon(
  c: Ctx,
  light: HeightsLight,
  { x, y, r, lit = light.side }: Moon = MOON,
) {
  const a = light.moon;
  if (a <= 0) return;
  bloom(c, x, y, r * 4.4, r * 4.4, [226, 206, 255], 0.3 * a);
  bloom(c, x, y, r * 2, r * 2, [255, 240, 220], 0.32 * a);
  // The dark of the moon, just seen (earthshine).
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = css([188, 172, 226], 0.2 * a);
  c.fill();
  // The lit part: the disc less a disc pushed away from the sun.
  const dx = -lit * r * 0.42,
    dy = -r * 0.32,
    ri = r * 0.93;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  c.beginPath();
  c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
  c.arc(x + dx, y + dy, ri, 0, TAU, true);
  c.clip("evenodd");
  texture(c, x - r, y - r, r * 2, r * 2, 1, (px, py) => {
    const n = fbm(px / (r * 0.3), py / (r * 0.3), 19, 3);
    const col = mix(
      [255, 250, 234],
      [222, 198, 166],
      Math.max(0, n - 0.45) * 2,
    );
    return [col[0], col[1], col[2], 255 * a];
  });
  c.restore();
}

/** A soft ball: solid to `core` of its radius, then melting to nothing. */
function puff(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
  a: number,
  core: number,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, css(col, a));
  g.addColorStop(core, css(col, a));
  g.addColorStop(1, css(col, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/**
 * One cotton cloud on a flat, shaded foot at `cy`: about `3 * s` wide and `s`
 * tall. It is painted in three banks, back to front; each bank is one soft
 * mass (all its shade, then all its body, then the sun on its crowns), so
 * creases show between banks and no ball keeps a rim of its own.
 * `near` 0..1 deepens its shade toward the eye.
 */
export function cotton(
  c: Ctx,
  cx: number,
  cy: number,
  s: number,
  seed: number,
  light: HeightsLight,
  near = 0.5,
) {
  const r = rng(seed);
  const side = light.side;
  const sunny = mix(light.haze, light.cloudLit, 0.6 + near * 0.4);
  const body = mix(light.haze, light.cloud, 0.5 + near * 0.5);
  const shade = mix(light.haze, light.cloudShade, 0.35 + near * 0.65);
  const deep = mix(light.haze, light.cloudDeep, near);
  blob(c, cx, cy + s * 0.05, s * 1.6, s * 0.3, deep, 0.75);
  // [how high the bank stands, how wide, its lobes' size, how sunlit]
  for (const [rise, half, size, sun] of [
    [0.62, 0.78, 0.36, 1],
    [0.34, 1.12, 0.32, 0.72],
    [0.1, 1.34, 0.24, 0.4],
  ]) {
    const n = 7 + Math.round(r() * 2);
    const lobes = Array.from(
      { length: n },
      (_, i): [number, number, number] => {
        const t = ((i + 0.5) / n) * 2 - 1 + (r() - 0.5) * 0.16;
        const arch = Math.cos((t * Math.PI) / 2) ** 0.7;
        const lr = s * size * (0.6 + arch * 0.5 + r() * 0.35);
        return [
          cx + t * half * s,
          cy - s * rise * arch * (0.75 + r() * 0.4) - lr * 0.3,
          lr,
        ];
      },
    );
    for (const [x, y, lr] of lobes)
      puff(c, x - side * lr * 0.08, y + lr * 0.1, lr * 1.1, shade, 0.95, 0.66);
    for (const [x, y, lr] of lobes)
      puff(c, x + side * lr * 0.1, y - lr * 0.14, lr * 0.94, body, 0.9, 0.42);
    for (const [x, y, lr] of lobes) {
      const toSun = 0.5 + (0.5 * side * (x - cx)) / (s * 1.3);
      const a = sun * (0.35 + 0.65 * toSun);
      puff(c, x + side * lr * 0.26, y - lr * 0.38, lr * 0.66, sunny, a, 0.2);
      // A bud or two swelling out of the crown, uneven, half sunk in it.
      if (s > 28)
        for (let k = 0; k < 2; k++) {
          const turn = (r() - 0.5) * 1.9;
          const br = lr * (0.36 + r() * 0.24);
          const bx = x + Math.sin(turn) * lr * 0.66,
            by = y - Math.cos(turn) * lr * 0.58;
          puff(c, bx, by, br, body, 0.8, 0.3);
          puff(
            c,
            bx + side * br * 0.22,
            by - br * 0.26,
            br * 0.74,
            sunny,
            a * 0.85,
            0.1,
          );
        }
    }
  }
  // The foot sinks into its own shade.
  blob(c, cx, cy + s * 0.14, s * 1.5, s * 0.34, deep, 0.6);
}

/**
 * The sea of cloud from the horizon to `bottom`: rows that open toward the
 * eye as ground does, each lying on a band of its own shade, so no sky shows
 * between them. `rows` from far (0) to near (1).
 */
export function cloudSea(
  c: Ctx,
  light: HeightsLight,
  { bottom = H + 60, seed = 500, rows = 9 } = {},
) {
  // A floor of soft cloud under the rows, darker toward the eye.
  const g = c.createLinearGradient(0, HY - 14, 0, bottom);
  g.addColorStop(0, css(mix(light.haze, light.cloudLit, 0.55), 0));
  g.addColorStop(0.04, css(mix(light.haze, light.cloudLit, 0.5)));
  g.addColorStop(0.25, css(mix(light.haze, light.cloudShade, 0.45)));
  g.addColorStop(1, css(light.cloudDeep));
  c.fillStyle = g;
  c.fillRect(0, HY - 14, W, bottom - HY + 14);
  const r = rng(seed);
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const y = HY + 6 + (bottom - HY) * t ** 1.75;
    const s = 15 + 105 * t ** 1.3;
    for (let x = -s * 2; x < W + s * 2; x += s * (1.5 + r() * 1.3))
      cotton(
        c,
        x,
        y + (r() - 0.5) * s * 0.35,
        s * (0.75 + r() * 0.5),
        seed + i * 997 + Math.round(x),
        light,
        0.15 + t * 0.85,
      );
    // Air lying over the row, thinner as it nears: the depth of the sea.
    if (t < 0.7)
      bloom(c, W / 2, y - s * 0.2, W, s * 1.1, light.haze, 0.2 * (1 - t));
  }
}

/** Long, thin evening clouds high up, lit from below on the sun's side. */
export function streaks(c: Ctx, light: HeightsLight) {
  const r = rng(63);
  for (let i = 0; i < 11; i++) {
    const x = r() * W,
      y = H * (0.2 + r() * 0.24),
      len = 300 + r() * 520;
    const sunny = light.side < 0 ? 1 - x / W : x / W;
    for (let k = 0; k < 18; k++) {
      const t = k / 17;
      const px = x + (t - 0.5) * len,
        py = y + Math.sin(t * 3 + i) * 7;
      const thick = 6 + 13 * Math.sin(Math.PI * t);
      blob(c, px, py, 46, thick, light.cloudShade, 0.2);
      blob(c, px, py + 3, 42, thick * 0.6, light.glow, 0.1 + 0.32 * sunny);
    }
  }
}

/** Wisps of the sea drawn over a stone's hanging foot, to sink it in cloud. */
export function wisp(
  c: Ctx,
  cx: number,
  cy: number,
  w: number,
  seed: number,
  light: HeightsLight,
) {
  const r = rng(seed);
  const n = Math.max(3, Math.round(w / 100));
  for (let i = 0; i < n; i++)
    cotton(
      c,
      cx + ((i + 0.5) / n - 0.5 + (r() - 0.5) * 0.08) * w,
      cy + (r() - 0.5) * 34,
      30 + r() * 34,
      seed * 31 + i,
      light,
      0.5,
    );
}
