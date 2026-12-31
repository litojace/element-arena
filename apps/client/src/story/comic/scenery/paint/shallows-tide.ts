/**
 * Pearlwater Shallows' water when the tide is in (docs/story/chapter-2.md,
 * panels 2 to 4): what Tidelotl's temper throws up, and the water's edge
 * round a thing that stands in it.
 */
import {
  clamp01,
  css,
  fbm,
  ink,
  mix,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";

/** The splash's picture size (panel 3: Tidefin bursts out of the water). */
export const SPRAY_SIZE = { w: 1100, h: 620 } as const;

/** One flying drop: a bright bead, its tail back toward where it came from. */
function drop(c: Ctx, x: number, y: number, s: number, from: number) {
  const tail = s * 2.1;
  c.save();
  c.translate(x, y);
  c.rotate(from);
  c.beginPath();
  c.moveTo(-tail, 0);
  c.quadraticCurveTo(-s * 0.4, -s, s * 0.35, -s * 0.72);
  c.arc(0, 0, s, -0.9, 0.9);
  c.quadraticCurveTo(-s * 0.4, s, -tail, 0);
  c.closePath();
  const g = c.createLinearGradient(0, -s, 0, s);
  g.addColorStop(0, css(SHALLOWS.foam));
  g.addColorStop(0.55, css(SHALLOWS.shoal));
  g.addColorStop(1, css(SHALLOWS.lagoon));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.5, 0.5);
  c.beginPath();
  c.arc(-s * 0.1, -s * 0.36, s * 0.22, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.foam);
  c.fill();
  c.restore();
}

/**
 * How much water is in the air at (x, y) of the splash: over 0 is water.
 * A fan thrown from below the frame's foot, torn into streaks that run the
 * way it flies, thicker low down, each streak reaching its own height. Its
 * foot is foam on the ground it falls on: round and torn, never a ruled
 * edge.
 */
function sprayAt(x: number, y: number) {
  const { w, h } = SPRAY_SIZE;
  const dx = (x - w / 2) / (w * 0.5),
    dy = (h - y) / h;
  const a = Math.atan2(dx, dy + 0.32);
  const out = Math.hypot(dx * 0.92, dy);
  const reach =
    (0.9 - Math.abs(a) * 0.42) *
    (0.42 + 1.05 * fbm(a * 5.5 + 9, 0.5, 192, 2) ** 1.25);
  const streak = fbm(a * 26, out * 3.2, 193, 3) - 0.5;
  const tear = fbm(x / 26, y / 26, 194, 3) - 0.5;
  const foot = 0.02 + dx * dx * 0.3 + (fbm(x / 20, 3, 196, 3) - 0.35) * 0.12;
  return (
    Math.min((reach - out) * 1.7, (dy - foot) * 6 + 0.1) +
    streak * 0.55 * clamp01(dy * 5) +
    tear * (0.25 + out * 0.7)
  );
}

/** Near: water thrown up from the frame's foot, white where it is thick. */
export function spray(c: Ctx) {
  const { w, h } = SPRAY_SIZE;
  texture(c, 0, 0, w, h, 1, (x, y) => {
    const v = sprayAt(x, y);
    if (v <= -0.02) return [0, 0, 0, 0];
    // A thin sheet shows the sea's colour; folded over itself it is white.
    const fold = fbm(x / 18, y / 30, 195, 3);
    let col = mix(
      SHALLOWS.lagoon,
      SHALLOWS.foam,
      clamp01(v * 1.5 + (fold - 0.42) * 2.2),
    );
    // Lit on the left, shaded where the next streak stands in front.
    const lit = sprayAt(x - 5, y - 3) - v;
    col = tone(col, clamp01(-lit * 2.4) * 0.3);
    if (lit > 0) col = mix(col, SHALLOWS.sea, clamp01(lit * 2.2) * 0.55);
    // Its edge: a darker rim of the same water, not a black line.
    if (v < 0.05) col = mix(col, SHALLOWS.seaDeep, 0.5 * (1 - v / 0.05));
    return [...col, 255 * clamp01((v + 0.02) / 0.03)] as [
      number,
      number,
      number,
      number,
    ];
  });
  // Drops off its rim, small, flying the way they were thrown.
  const r = rng(190);
  for (let i = 0; i < 74; i++) {
    const a = (r() - 0.5) * 1.9;
    const out = 0.5 + r() * 0.5;
    const x = w / 2 + Math.sin(a) * out * w * 0.5,
      y = h - Math.cos(a) * out * h * 0.96;
    if (y < 14 || sprayAt(x, y) > -0.08) continue;
    drop(c, x, y, 2.5 + r() ** 2 * 8, Math.atan2(y - h * 1.3, x - w / 2));
  }
}

/**
 * The water lapping at the foot of something `w` wide standing at (x, y):
 * short bright strokes, none the same length, drifting off its sides.
 */
export function lapping(c: Ctx, x: number, y: number, w: number, col: RGB) {
  const r = rng(Math.round(x + y * 3));
  const n = 5 + Math.round(w / 46);
  for (let i = 0; i < n; i++) {
    const at = (i + r()) / n - 0.5;
    const len = w * (0.05 + r() * 0.09) + 8;
    const down = Math.min(9, w * 0.05) * (1 - (at * 2) ** 2) + r() * 8;
    c.beginPath();
    c.ellipse(
      x + at * w * 1.24,
      y + down,
      len,
      1.6 + r() * 1.8,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(col, 0.3 + r() * 0.5);
    c.fill();
  }
}
