/**
 * The night over Inkwell Gardens: violet deepening overhead, stars, a
 * crescent moon high on the left (every garden painting is lit from there),
 * thin cloud the moon catches, and far hills in the mist.
 */
import { cumulus } from "../../../../lobby-dens/scenery";
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  clamp01,
  css,
  fbm,
  mix,
  rng,
  texture,
  type Ctx,
} from "./brush";
import { GARDEN } from "./gardens-palette";

const { w: W } = FRAME;

/** The sky from the top of the frame down past the horizon at `hy`. */
export function nightSky(c: Ctx, hy: number, seed: number) {
  const g = c.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, css(GARDEN.zenith));
  g.addColorStop(0.45, css(GARDEN.skyMid));
  g.addColorStop(0.82, css(GARDEN.skyLow));
  g.addColorStop(1, css(GARDEN.horizon));
  c.fillStyle = g;
  c.fillRect(0, 0, W, FRAME.h);
  texture(c, 0, 0, W, hy, 5, (x, y) => {
    const n = fbm(x / 460, y / 130, seed, 4) - 0.5;
    return n > 0 ? [...GARDEN.horizon, n * 120] : [...GARDEN.zenith, -n * 130];
  });
  const r = rng(seed * 7 + 1);
  for (let i = 0; i < 230; i++) {
    const x = r() * W,
      y = r() ** 1.4 * hy * 0.86;
    const big = r();
    const s = big > 0.94 ? 2.6 : big > 0.7 ? 1.6 : 1;
    const a = (0.35 + r() * 0.6) * clamp01(1.15 - y / hy);
    c.fillStyle = css(GARDEN.star, a);
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
    if (big > 0.94) blob(c, x, y, 11, 11, GARDEN.moonGlow, 0.4 * a);
  }
}

/** The crescent moon, its horns to the upper right, faint earthlight in it. */
export function crescentMoon(c: Ctx, x: number, y: number, r: number) {
  bloom(c, x, y, r * 9, r * 7, GARDEN.moonGlow, 0.32);
  bloom(c, x, y, r * 3.2, r * 3.2, GARDEN.moonGlow, 0.5);
  c.fillStyle = css(mix(GARDEN.skyMid, GARDEN.moonGlow, 0.22));
  c.beginPath();
  c.arc(x, y, r * 0.98, 0, Math.PI * 2);
  c.fill();
  // The lit limb: a disc with a second, offset disc's edge taken from it.
  const tilt = -0.5;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  const crescent = () => {
    c.beginPath();
    c.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5);
    c.ellipse(0, 0, r * 0.45, r, 0, Math.PI * 1.5, Math.PI * 0.5, true);
    c.closePath();
  };
  crescent();
  c.fillStyle = css(GARDEN.moon);
  c.fill();
  crescent();
  c.clip();
  texture(c, -r, -r, r * 2, r * 2, 1, (tx, ty) => {
    const n = fbm(tx / (r * 0.4), ty / (r * 0.4), 9, 3);
    return [...GARDEN.skyLow, clamp01(n - 0.5) * 150];
  });
  c.restore();
}

/** Long thin clouds, their edges silver where the moon catches them. */
export function moonClouds(
  c: Ctx,
  spots: readonly (readonly [number, number, number])[],
  seed: number,
) {
  spots.forEach(([x, y, s], i) =>
    cumulus(c, x, y, s, seed + i * 31, {
      lit: GARDEN.cloudLit,
      shade: GARDEN.cloud,
      belly: GARDEN.skyLow,
    }),
  );
}

/** Rows of far wooded hills, paler and more violet the farther they are. */
export function farHills(c: Ctx, hy: number, seed: number) {
  const rows = [
    { base: hy - 34, amp: 70, mist: 0.72 },
    { base: hy - 6, amp: 56, mist: 0.5 },
    { base: hy + 22, amp: 44, mist: 0.28 },
  ];
  rows.forEach(({ base, amp, mist }, i) => {
    const top = (x: number) =>
      base -
      (fbm(x / 520, i, seed, 3) - 0.3) * amp * 1.6 -
      Math.abs(Math.sin(x / 7.3) + Math.sin(x / 4.1)) *
        (1.2 + i) *
        fbm(x / 60, i, seed + 4, 2);
    c.beginPath();
    c.moveTo(0, FRAME.h);
    for (let x = 0; x <= W + 3; x += 3) c.lineTo(x, top(x));
    c.lineTo(W, FRAME.h);
    c.closePath();
    const g = c.createLinearGradient(0, base - amp, 0, base + 60);
    const body = mix([26, 24, 62], GARDEN.horizon, mist);
    g.addColorStop(0, css(body));
    g.addColorStop(1, css(mix(body, GARDEN.mist, 0.6)));
    c.fillStyle = g;
    c.fill();
  });
}

/** Mist lying in a band, in long soft drifts. */
export function mist(
  c: Ctx,
  y: number,
  h: number,
  strength: number,
  seed: number,
) {
  texture(c, 0, y - h, W, h * 2, 6, (x, ty) => {
    const v = 1 - Math.abs(ty - y) / h;
    const n = fbm(x / 420, ty / 46, seed, 4);
    return [
      ...GARDEN.mist,
      clamp01(v) * clamp01((n - 0.28) * 1.9) * strength * 255,
    ];
  });
}
