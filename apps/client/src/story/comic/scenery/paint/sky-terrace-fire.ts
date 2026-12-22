/**
 * A tall column of fire standing in a brazier (the Terrace's three, chapter
 * 6, panels 13 to 16), for a light picture: tongues inside one another,
 * drawn out and leaning as heat rises, and the glow they throw.
 */
import { bloom, css, hash01, mix, trace, type Ctx, type RGB } from "./brush";
import { PEAKS } from "./peaks-light";

type Pt = [number, number];

/** One tongue: full near its foot, winding as it thins to a tip. */
function tongue(
  c: Ctx,
  o: { x: number; y: number; w: number; h: number; sway: number; seed: number },
  fill: string | CanvasGradient,
) {
  const { x, y, w, h, sway, seed } = o;
  const phase = hash01(seed, 1) * 6;
  const mid = (t: number) => x + Math.sin(t * 5.4 + phase) * sway * t;
  const half = (t: number) =>
    (w / 2) *
    (0.74 + 0.5 * Math.sin(Math.min(1, t * 3.2) * Math.PI * 0.5)) *
    (1 - t) ** 0.72 *
    (1 + 0.12 * Math.sin(t * 13 + phase * 2) * t);
  const side = (e: -1 | 1): Pt[] =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      // The foot is round: it sits in the bowl, not on a line.
      const foot = (1 - t) ** 12 * w * 0.12;
      return [mid(t) + e * half(t), y - h * t - foot * 0.4];
    });
  trace(c, [...side(-1), ...side(1).reverse(), [x, y + w * 0.07]]);
  c.fillStyle = fill;
  c.fill();
}

/** The column: its foot in a bowl `w` wide at (x, y), `h` tall. */
export function fireColumn(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  const rising = (foot: RGB, tip: RGB, tall: number, a: number) => {
    const g = c.createLinearGradient(0, y, 0, y - tall);
    g.addColorStop(0, css(foot, a));
    g.addColorStop(0.6, css(mix(foot, tip, 0.6), a));
    g.addColorStop(1, css(tip, a * 0.8));
    return g;
  };
  const { lavaDeep, lava, flame, lavaCore } = PEAKS;
  // Side licks first, then the body, each brighter one inside the last.
  for (const [dx, k, tall] of [
    [-0.3, 0.42, 0.5],
    [0.32, 0.4, 0.58],
    [-0.12, 0.44, 0.76],
  ])
    tongue(
      c,
      {
        x: x + dx * w,
        y: y - w * 0.02,
        w: w * k,
        h: h * tall,
        sway: w * 0.2,
        seed: seed + dx * 10,
      },
      rising(lava, lavaDeep, h * tall, 1),
    );
  for (const [k, tall, foot, tip] of [
    [0.94, 1, lava, lavaDeep],
    [0.7, 0.8, flame, lava],
    [0.44, 0.56, lavaCore, flame],
  ] as const)
    tongue(
      c,
      { x, y, w: w * k, h: h * tall, sway: w * 0.17, seed },
      rising(foot, tip, h * tall, 1),
    );
  // Sparks let go of the tip.
  for (let i = 0; i < 9; i++) {
    const u = hash01(i, seed + 3);
    c.beginPath();
    c.arc(
      x + (hash01(i, seed + 4) - 0.5) * w * 1.3,
      y - h * (0.62 + u * 0.56),
      w * (0.012 + hash01(i, seed + 5) * 0.014),
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(flame, 0.95 - u * 0.4);
    c.fill();
  }
}

/** What a column throws round itself: a picture of its own, so it breathes. */
export function fireGlow(c: Ctx, x: number, y: number, w: number, h: number) {
  bloom(c, x, y - h * 0.42, w * 2.6, h * 0.86, PEAKS.lava, 0.5);
  bloom(c, x, y - h * 0.16, w * 0.7, h * 0.3, PEAKS.lavaCore, 0.55);
}
