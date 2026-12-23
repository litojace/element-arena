/**
 * The sky over Dozy Heights: the dome of the hour (heights-light.ts), stars,
 * the crescent moon and long evening clouds. The sea of cloud under it is
 * cloud-sea.ts.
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
