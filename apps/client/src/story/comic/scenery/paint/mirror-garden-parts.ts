/**
 * The Mirror Garden's things: tall mirrors on posts, topiary, a stone
 * lantern, lilies. Drawn at the context's origin, foot at y = 0.
 */
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { sunRelief } from "./brass";
import { marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { hedgeFill } from "./promenade-planting";
import { TAU, glint } from "./promenade-props";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;

/** A tall gilt mirror on a turned post, facing `turn` (-1 west, 1 east). */
export function gardenMirror(
  c: Ctx,
  s: number,
  haze: Haze,
  { turn, seed }: { turn: number; seed: number },
) {
  marbleBlock(c, s, haze, { x: 0, y: 0, w: 150, h: 30, top: 10, seed });
  const gold = { side: 1, haze, seed, base: PROM.gold };
  turned(c, s, { ...gold, y0: -34, y1: -70, half: (t) => 34 - 22 * t });
  turned(c, s, {
    ...gold,
    y0: -70,
    y1: -176,
    half: (t) => 11 + 7 * Math.exp(-(((t - 0.5) / 0.14) ** 2)),
  });
  // The yoke that lets it turn.
  c.beginPath();
  c.moveTo(-86, -300);
  c.quadraticCurveTo(-92, -178, 0, -172);
  c.quadraticCurveTo(92, -178, 86, -300);
  c.lineTo(74, -300);
  c.quadraticCurveTo(78, -196, 0, -190);
  c.quadraticCurveTo(-78, -196, -74, -300);
  c.closePath();
  c.fillStyle = css(haze(tone(PROM.gold, -0.14)));
  c.fill();
  inkAt(c, s, 2);
  const cy = -352,
    ry = 158,
    rx = 84 * (1 - Math.abs(turn) * 0.16);
  const thick = turn * 9;
  // The frame's edge, then its face, then the glass.
  c.beginPath();
  c.ellipse(-thick, cy, rx, ry, 0, 0, TAU);
  c.fillStyle = css(haze(PROM.goldShade));
  c.fill();
  inkAt(c, s, 2.2);
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  const rim = c.createLinearGradient(-rx, cy - ry, rx, cy + ry);
  rim.addColorStop(0, css(haze(PROM.goldLit)));
  rim.addColorStop(0.5, css(haze(PROM.gold)));
  rim.addColorStop(1, css(haze(PROM.goldShade)));
  c.fillStyle = rim;
  c.fill();
  inkAt(c, s, 2.2);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU;
    c.beginPath();
    c.arc(Math.cos(a) * rx * 0.91, cy + Math.sin(a) * ry * 0.95, 3.6, 0, TAU);
    c.fillStyle = css(haze(PROM.goldLit));
    c.fill();
    inkAt(c, s, 0.8, 0.5);
  }
  mirrorGlass(c, s, haze, { cy, rx: rx * 0.82, ry: ry * 0.89, turn });
  sunRelief(c, s, haze, { x: 0, y: cy - ry + 3, r: 40 });
  c.beginPath();
  c.arc(0, cy + ry + 7, 12, 0, TAU);
  c.fillStyle = css(haze(PROM.goldLit));
  c.fill();
  inkAt(c, s, 1.6);
}
/** What the glass holds: pale sky, a line of hedge, the light it throws. */
function mirrorGlass(
  c: Ctx,
  s: number,
  haze: Haze,
  { cy, rx, ry, turn }: { cy: number; rx: number; ry: number; turn: number },
) {
  c.save();
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  const g = c.createLinearGradient(0, cy - ry, 0, cy + ry);
  g.addColorStop(0, css(haze(PROM.glareSky)));
  g.addColorStop(0.55, css(haze(PROM.white)));
  g.addColorStop(0.62, css(haze(mix(PROM.hedge, PROM.glass, 0.45))));
  g.addColorStop(0.8, css(haze(mix(PROM.hedge, PROM.glass, 0.62))));
  g.addColorStop(1, css(haze(PROM.marble)));
  c.fillStyle = g;
  c.fill();
  c.clip();
  blob(c, turn * rx * 0.3, cy - ry * 0.1, rx * 0.9, ry * 0.7, PROM.white, 0.85);
  for (const [at, wide, a] of [
    [-0.5, 0.3, 0.5],
    [0.02, 0.12, 0.42],
  ]) {
    trace(c, [
      [rx * (at + 0.45), cy - ry],
      [rx * (at + 0.45 + wide), cy - ry],
      [rx * (at - 0.35 + wide), cy + ry],
      [rx * (at - 0.35), cy + ry],
    ]);
    c.fillStyle = css(PROM.white, a);
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  inkAt(c, s, 1.8);
  glint(c, turn * rx * 0.42, cy - ry * 0.42, 19);
}

/** A clipped shrub of balls on a stem in a marble tub, or a cone. */
export function topiary(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { shape: "balls" | "cone"; h: number; side: number; seed: number },
) {
  const { shape, h, side, seed } = o;
  const tub = h * 0.2,
    wide = h * 0.16;
  c.fillStyle = css(haze(PROM.barkDeep));
  c.fillRect(-h * 0.016, -h * 0.9, h * 0.032, h * 0.75);
  const green = (pts: [number, number][], k: number) =>
    hedgeFill(c, s, haze, { pts, side, seed: seed + k, leaf: 7.5, tan: true });
  if (shape === "cone")
    green(
      Array.from({ length: 21 }, (_, i): [number, number] => {
        const t = i / 20;
        const x = (t * 2 - 1) * h * 0.23;
        return i < 1 || i > 19
          ? [x, -tub * 1.02]
          : [
              x * (1 - (1 - Math.abs(t * 2 - 1)) * 0.02),
              -tub - (h - tub) * (1 - Math.abs(t * 2 - 1)) ** 0.94,
            ];
      }),
      0,
    );
  else
    for (const [y, r] of [
      [-h * 0.42, h * 0.2],
      [-h * 0.7, h * 0.155],
      [-h * 0.92, h * 0.105],
    ])
      green(
        Array.from({ length: 28 }, (_, i): [number, number] => {
          const a = (i / 28) * TAU;
          return [Math.cos(a) * r, y + Math.sin(a) * r * 0.94];
        }),
        Math.round(r),
      );
  turned(c, s, {
    side,
    haze,
    seed,
    y0: 0,
    y1: -tub,
    half: (t) => wide * (0.68 + t * 0.3),
  });
  turned(c, s, {
    side,
    haze,
    seed,
    y0: -tub * 0.82,
    y1: -tub,
    half: () => wide * 1.06,
    base: PROM.gold,
    line: 1.7,
  });
}

/** A squat stone lantern, its light lost in all that light. */
export function stoneLantern(c: Ctx, s: number) {
  const stone = {
    side: 1,
    haze: (col: RGB) => mix(col, PROM.marbleShade, 0.3),
    seed: 5,
  };
  turned(c, s, { ...stone, y0: 0, y1: -40, half: (t) => 92 - t * 14 });
  turned(c, s, {
    ...stone,
    y0: -40,
    y1: -200,
    half: (t) => 34 + 12 * Math.cos(Math.PI * 2 * t),
  });
  turned(c, s, { ...stone, y0: -200, y1: -236, half: (t) => 46 + 44 * t });
  // The light box: a dim warm window either side of its post.
  turned(c, s, { ...stone, y0: -236, y1: -350, half: () => 62 });
  for (const x of [-34, 10]) {
    c.beginPath();
    c.rect(x, -334, 26, 80);
    const g = c.createLinearGradient(0, -334, 0, -254);
    g.addColorStop(0, css(PROM.goldLit));
    g.addColorStop(1, css(PROM.gold));
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 2);
  }
  turned(c, s, {
    ...stone,
    y0: -350,
    y1: -430,
    half: (t) => 128 * (1 - t) ** 0.72 + 14,
  });
  turned(c, s, {
    ...stone,
    y0: -430,
    y1: -470,
    half: (t) => 17 * Math.sin(Math.PI * (0.3 + t * 0.66)) + 2,
  });
}

/** A lily leaf from above, notched, `r` wide, seen at a slant `k`. */
export function lilyPad(
  c: Ctx,
  o: { x: number; y: number; r: number; k: number; turn: number; seed: number },
) {
  const { x, y, r, k, turn, seed } = o;
  const own = hash01(seed, 3);
  const base = mix(PROM.leaf, PROM.hedgeLit, own * 0.6);
  c.save();
  c.translate(x, y);
  c.scale(1, k);
  c.rotate(turn);
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, r, 0.2, TAU - 0.2);
  c.closePath();
  const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, css(tone(base, 0.2)));
  g.addColorStop(0.85, css(tone(base, -0.12)));
  g.addColorStop(1, css(tone(base, -0.34)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1.4, 2);
  for (let i = 0; i < 11; i++) {
    const a = 0.42 + (i / 10) * (TAU - 0.84);
    c.beginPath();
    c.moveTo(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1);
    c.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
    inkAt(c, 1.2, 1.1, 0.3);
  }
  c.restore();
}
/** A water lily open on the water. */
export function lilyFlower(c: Ctx, x: number, y: number, r: number, col: RGB) {
  for (const [n, size, lift, k] of [
    [9, 1, 0.2, -0.08],
    [7, 0.74, 0.34, 0.2],
    [5, 0.46, 0.44, 0.45],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = ((i + (n % 2) * 0.5) / n) * TAU;
      const ex = x + Math.cos(a) * r * size,
        ey = y - r * lift + Math.sin(a) * r * size * 0.5;
      const mx = x + Math.cos(a) * r * size * 0.5,
        my = y - r * lift * 0.8 + Math.sin(a) * r * size * 0.26;
      const nx = -Math.sin(a) * r * 0.2,
        ny = Math.cos(a) * r * 0.15;
      c.beginPath();
      c.moveTo(x, y - r * lift * 0.5);
      c.quadraticCurveTo(mx + nx, my + ny, ex, ey);
      c.quadraticCurveTo(mx - nx, my - ny, x, y - r * lift * 0.5);
      c.closePath();
      c.fillStyle = css(tone(col, k + (Math.sin(a) < 0 ? 0.08 : -0.08)));
      c.fill();
      inkAt(c, 1, 1.4, 0.6);
    }
  }
  blob(c, x, y - r * 0.42, r * 0.22, r * 0.16, PROM.gold, 1);
}

/** Raked pale gravel at a ground point. */
export function gravelAt(x: number, d: number, s: number): RGB {
  let col = mix(
    PROM.marble,
    PROM.rose,
    0.16 + fbm(x / 210, d / 180, 3, 3) * 0.2,
  );
  const rake = Math.sin(d / 9 + fbm(x / 160, d / 120, 5, 2) * 5);
  col = tone(col, rake * 0.05 * clamp01(s * 1.3));
  // Small stones, each a little its own color, dark between them.
  const chip = valueNoise(x / 4.2, d / 8.5, 7);
  const gap = valueNoise(x / 6.5, d / 13, 9);
  col = tone(col, (chip - 0.5) * 0.34 * clamp01(s * 0.9));
  return gap < 0.24 ? tone(col, -0.2 * clamp01(s * 0.9)) : col;
}

/** Fallen petals over a strip of ground. */
export function petals(
  c: Ctx,
  o: { x: number; y: number; w: number; h: number; n: number; seed: number },
) {
  const r = rng(o.seed);
  for (let i = 0; i < o.n; i++) {
    const x = o.x + r() * o.w,
      y = o.y + r() * o.h,
      size = 3 + ((y - o.y) / o.h) * 5;
    c.beginPath();
    c.ellipse(x, y, size, size * 0.45, r() * 3, 0, TAU);
    c.fillStyle = css(PROM.petals[Math.floor(r() * 4)]);
    c.fill();
    inkAt(c, 1, 0.8, 0.4);
  }
}
/** Shade under things that stand in a row. */
export const rowShade = (
  c: Ctx,
  spots: readonly (readonly [number, number, number])[],
) =>
  castShade(
    c,
    (g) => {
      for (const [x, y, r] of spots) {
        g.beginPath();
        g.ellipse(x - r * 0.3, y, r, r * 0.17, 0, 0, TAU);
        g.fill();
      }
    },
    10,
  );
