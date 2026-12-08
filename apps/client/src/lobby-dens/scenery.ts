/**
 * Painted scenery for the dens' windows (docs/lobby-dens.md, "Painted
 * layers"): what every den's view is painted with, so a sky, a cloud or a
 * hill reads the same through every window. Light from the upper left,
 * the air paling with distance, clouds of soft cotton puffs (owner, 8 Dec:
 * every cloud the cotton one).
 */
import {
  blob,
  fbm,
  hex,
  rng,
  texture,
  valueNoise,
  type Ctx,
  type RGB,
} from "./paint-kit";

export { blob, fbm, hex, rng, texture, valueNoise, type Ctx, type RGB };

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

/** A vertical sky: colour stops from the top of `y`..`y + h` down. */
export function sky(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  stops: readonly (readonly [number, string])[],
) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([at, col]) => g.addColorStop(at, col));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** A sun or moon: its bloom, a soft disc, a bright core. */
export function sun(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  glow: string,
  disc: string,
) {
  blob(c, x, y, r * 6, r * 5, hex(glow), 0.5);
  blob(c, x, y, r * 2.4, r * 2.4, hex(glow), 0.8);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = disc;
  c.fill();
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

/** Grassy or leafy speckle over a rect: light and dark flecks. */
export function speckled(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  light: RGB,
  dark: RGB,
  strength = 90,
  cell = 0.75,
) {
  texture(c, x, y, w, h, cell, (tx, ty) => {
    const v =
      valueNoise(tx / 1.2, ty / 3, seed) -
      0.5 +
      (fbm(tx / 26, ty / 10, seed + 1, 2) - 0.5) * 0.8;
    return v > 0
      ? ([...light, v * strength] as [number, number, number, number])
      : ([...dark, -v * strength * 1.2] as [number, number, number, number]);
  });
}

/** A pine: tiers of soft boughs, dark inside, lit on the left; snow if asked. */
export function pine(
  c: Ctx,
  x: number,
  base: number,
  h: number,
  dark: string,
  lit: string,
  snow = false,
) {
  c.fillStyle = "#4a3324";
  c.fillRect(x - h * 0.03, base - h * 0.12, h * 0.06, h * 0.12);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const top = base - h + t * h * 0.7 - h * 0.05,
      bot = base - h * 0.1 - (tiers - 1 - i) * h * 0.18 * 0.6;
    const half = h * (0.14 + t * 0.2);
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x - half * 0.4, (top + bot) / 2, x - half, bot);
    c.quadraticCurveTo(x, bot - h * 0.04, x + half, bot);
    c.quadraticCurveTo(x + half * 0.4, (top + bot) / 2, x, top);
    c.fillStyle = dark;
    c.fill();
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x - half * 0.4, (top + bot) / 2, x - half, bot);
    c.quadraticCurveTo(
      x - half * 0.3,
      bot - h * 0.03,
      x - half * 0.05,
      bot - h * 0.02,
    );
    c.closePath();
    c.fillStyle = lit;
    c.fill();
    if (snow) {
      c.beginPath();
      c.moveTo(x - half * 0.95, bot - 0.5);
      c.quadraticCurveTo(x, bot - h * 0.09, x + half * 0.95, bot - 0.5);
      c.quadraticCurveTo(x, bot - h * 0.04, x - half * 0.95, bot - 0.5);
      c.fillStyle = "rgba(245,250,255,.95)";
      c.fill();
    }
  }
}

/** A round leafy tree: clusters dark inside, lit toward the upper left. */
export function leafy(
  c: Ctx,
  x: number,
  base: number,
  r: number,
  seed: number,
  greens = ["#2f6b33", "#3d7f3a", "#4f9444", "#62a64e"],
) {
  c.fillStyle = "#5b3e27";
  c.fillRect(x - r * 0.08, base - r * 1.1, r * 0.16, r * 1.1);
  const lr = rng(seed);
  const cy = base - r * 1.5;
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < 40; i++) {
      const a = lr() * Math.PI * 2,
        d = Math.sqrt(lr());
      const lx = x + Math.cos(a) * d * r,
        ly = cy + Math.sin(a) * d * r * 0.8;
      const lit = (-(lx - x) / r) * 0.5 - ((ly - cy) / r) * 0.5;
      const k = Math.max(0, Math.min(3, Math.round(pass + lit * 1.2)));
      c.fillStyle = greens[k];
      c.beginPath();
      c.arc(lx, ly, r * (0.12 + lr() * 0.12 - pass * 0.02), 0, Math.PI * 2);
      c.fill();
    }
}

/** Clip to a circle (a round window) for what `draw` paints. */
export function inCircle(
  c: Ctx,
  cx: number,
  cy: number,
  r: number,
  draw: () => void,
) {
  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.clip();
  draw();
  c.restore();
}

/**
 * Noise that repeats every `period` along x (for a strip that loops as it
 * slides: foam, a planet's clouds), varying freely along y.
 */
export function loopNoise(
  x: number,
  y: number,
  period: number,
  ring: number,
  seed: number,
  octaves = 4,
) {
  const a = (x / period) * Math.PI * 2;
  return fbm(
    Math.cos(a) * ring + y * 0.37,
    Math.sin(a) * ring + y * 0.61,
    seed,
    octaves,
  );
}

/**
 * A slender bird seen from the side, sitting: a tapered body, a small head,
 * a fine beak, a long tail, lit on its upper side. Faces left; `s` scales.
 */
export function perched(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  back: string,
  belly: string,
  beak: string,
) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // Tail, then body, then head.
  c.beginPath();
  c.moveTo(10, -2);
  c.quadraticCurveTo(20, 0, 27, 5);
  c.lineTo(25, 7);
  c.quadraticCurveTo(18, 4, 9, 3);
  c.closePath();
  c.fillStyle = back;
  c.fill();
  c.beginPath();
  c.moveTo(-8, -4);
  c.bezierCurveTo(-6, -11, 6, -11, 12, -3);
  c.bezierCurveTo(10, 4, 0, 7, -6, 3);
  c.closePath();
  c.fillStyle = belly;
  c.fill();
  c.beginPath();
  c.moveTo(-8, -4);
  c.bezierCurveTo(-5, -11, 7, -11, 12, -3);
  c.bezierCurveTo(6, -4, -2, -4, -8, -4);
  c.closePath();
  c.fillStyle = back;
  c.fill();
  // The wing, a darker sweep over the back.
  c.beginPath();
  c.moveTo(-2, -6);
  c.quadraticCurveTo(8, -8, 16, -1);
  c.quadraticCurveTo(7, -2, -1, -2);
  c.closePath();
  c.fillStyle = "rgba(20,30,50,.28)";
  c.fill();
  c.beginPath();
  c.arc(-9, -8, 4.2, 0, Math.PI * 2);
  c.fillStyle = back;
  c.fill();
  c.beginPath();
  c.moveTo(-13, -8.5);
  c.lineTo(-17.5, -7.5);
  c.lineTo(-13, -6.6);
  c.closePath();
  c.fillStyle = beak;
  c.fill();
  c.beginPath();
  c.arc(-10.2, -8.8, 0.9, 0, Math.PI * 2);
  c.fillStyle = "#1a1a1f";
  c.fill();
  c.fillStyle = "rgba(255,255,255,.35)";
  c.beginPath();
  c.ellipse(-3, -8, 5, 1.4, -0.2, 0, Math.PI * 2);
  c.fill();
  // Fine legs.
  c.strokeStyle = "#5a4a3a";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, 4);
  c.lineTo(-1, 9);
  c.moveTo(3, 4);
  c.lineTo(3, 9);
  c.stroke();
  c.restore();
}

/** A gull gliding: long tapered wings in a shallow M, a white body. */
export function gull(c: Ctx, x: number, y: number, s: number, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  const wing = (dir: number) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(dir * 6, -6, dir * 13, -4);
    c.quadraticCurveTo(dir * 18, -3, dir * 24, 1);
    c.quadraticCurveTo(dir * 17, -1, dir * 12, 0);
    c.quadraticCurveTo(dir * 6, 1, 0, 2);
    c.closePath();
    c.fillStyle = "#f4f6fa";
    c.fill();
    c.beginPath();
    c.moveTo(dir * 18, -2.6);
    c.quadraticCurveTo(dir * 21, -2, dir * 24, 1);
    c.quadraticCurveTo(dir * 20, -0.5, dir * 17, -1);
    c.closePath();
    c.fillStyle = "#3a4250";
    c.fill();
    c.beginPath();
    c.moveTo(dir * 2, 1.4);
    c.quadraticCurveTo(dir * 8, 0.6, dir * 14, -0.6);
    c.strokeStyle = "rgba(120,135,160,.6)";
    c.lineWidth = 0.7;
    c.stroke();
  };
  wing(-1);
  wing(1);
  c.beginPath();
  c.ellipse(0, 1, 2.2, 3.2, 0, 0, Math.PI * 2);
  c.fillStyle = "#ffffff";
  c.fill();
  c.restore();
}
